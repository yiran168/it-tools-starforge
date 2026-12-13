import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import CameraRecorder from './camera-recorder.vue';

function mountRecorder(getUserMedia = vi.fn(), secure = true) {
  const mediaDevices = Object.assign(new EventTarget(), {
    getUserMedia,
    enumerateDevices: vi.fn().mockResolvedValue([]),
  });
  vi.stubGlobal('isSecureContext', secure);
  vi.stubGlobal('navigator', { mediaDevices });
  return mount(CameraRecorder, { global: { plugins: [createPinia()] } });
}

function mockStream() {
  const track = Object.assign(new EventTarget(), { stop: vi.fn(), getSettings: () => ({ deviceId: 'video' }) });
  return { track, getTracks: () => [track], getVideoTracks: () => [track], getAudioTracks: () => [] };
}

describe('Camera recorder', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('does not access devices on page load or in insecure contexts', async () => {
    const request = vi.fn();
    const wrapper = mountRecorder(request, false);
    await flushPromises();
    expect(wrapper.text()).toContain('HTTPS');
    expect(wrapper.find('button').exists()).toBe(false);
    expect(request).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it('handles browsers without media capture', () => {
    vi.stubGlobal('navigator', {});
    const wrapper = mount(CameraRecorder, { global: { plugins: [createPinia()] } });
    expect(wrapper.text()).toContain('supports webcam capture');
    expect(wrapper.find('button').exists()).toBe(false);
    wrapper.unmount();
  });

  it.each([
    ['NotFoundError', 'not found'],
    ['NotAllowedError', 'Access blocked'],
    ['NotReadableError', 'Close other apps'],
  ])('handles %s and allows a camera-only retry', async (name, message) => {
    const active = mockStream();
    const request = vi.fn().mockRejectedValueOnce(new DOMException('failure', name)).mockResolvedValueOnce(active);
    const wrapper = mountRecorder(request);
    await flushPromises();
    expect(request).not.toHaveBeenCalled();
    expect(navigator.mediaDevices.enumerateDevices).not.toHaveBeenCalled();
    await wrapper.get('button').trigger('click');
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toContain(message);
    await wrapper.get('input').setValue(false);
    await wrapper.get('button').trigger('click');
    await flushPromises();
    expect(request).toHaveBeenLastCalledWith({ video: true, audio: false });
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(wrapper.find('video').exists()).toBe(true);
    expect(wrapper.text()).toContain('Video recording is not supported');
    await wrapper.get('button').trigger('click');
    expect(active.track.stop).toHaveBeenCalledOnce();
    expect(wrapper.find('video').exists()).toBe(false);
    wrapper.unmount();
  });

  it('stops a stream granted after navigation without presenting another prompt', async () => {
    const active = mockStream();
    let grant!: (stream: typeof active) => void;
    const request = vi.fn(() => new Promise<typeof active>((resolve) => {
      grant = resolve;
    }));
    const wrapper = mountRecorder(request);
    await wrapper.get('button').trigger('click');
    await wrapper.get('button').trigger('click');
    wrapper.unmount();
    grant(active);
    await flushPromises();
    expect(request).toHaveBeenCalledOnce();
    expect(active.track.stop).toHaveBeenCalledOnce();
  });

  it('keeps preview separate from recording and releases both tracks on navigation', async () => {
    const active = mockStream();
    const microphone = mockStream().track;
    const capture = { ...active, getTracks: () => [active.track, microphone], getAudioTracks: () => [microphone] };
    const request = vi.fn().mockResolvedValue(capture);
    const recorder = vi.fn();
    vi.stubGlobal('MediaRecorder', Object.assign(recorder, { isTypeSupported: () => true }));
    const wrapper = mountRecorder(request);
    await wrapper.get('button').trigger('click');
    await flushPromises();
    expect(request).toHaveBeenCalledWith({ video: true, audio: true });
    expect(wrapper.text()).toContain('Start recording');
    expect(recorder).not.toHaveBeenCalled();
    wrapper.unmount();
    expect(active.track.stop).toHaveBeenCalledOnce();
    expect(microphone.stop).toHaveBeenCalledOnce();
  });

  it('handles a disconnected camera and a failed device list', async () => {
    const active = mockStream();
    const wrapper = mountRecorder(vi.fn().mockResolvedValue(active));
    vi.mocked(navigator.mediaDevices.enumerateDevices).mockRejectedValueOnce(new DOMException('Blocked'));
    await wrapper.get('button').trigger('click');
    await flushPromises();
    expect(wrapper.find('video').exists()).toBe(true);
    active.track.dispatchEvent(new Event('ended'));
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toContain('disconnected');
    expect(active.track.stop).toHaveBeenCalledOnce();
    wrapper.unmount();
  });
});
