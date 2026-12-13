<script setup lang="ts">
import { shallowRef } from 'vue';

import { useMediaRecorder } from './useMediaRecorder';

interface Media { type: 'image' | 'video'; value: string; createdAt: Date }

const video = ref<HTMLVideoElement>();
const medias = ref<Media[]>([]);
const devices = shallowRef<MediaDeviceInfo[]>([]);
const cameras = computed(() => devices.value.filter(device => device.kind === 'videoinput'));
const microphones = computed(() => devices.value.filter(device => device.kind === 'audioinput'));
const currentCamera = ref<string>();
const currentMicrophone = ref<string>();
const includeAudio = ref(true);
const stream = shallowRef<MediaStream>();
const pending = ref(false);
const error = ref('');
const isSupported = window.isSecureContext !== false && typeof navigator.mediaDevices?.getUserMedia === 'function';
let disposed = false;

const {
  isRecordingSupported,
  onRecordAvailable,
  startRecording,
  stopRecording,
  pauseRecording,
  recordingState,
  resumeRecording,
} = useMediaRecorder({
  stream,
});

onRecordAvailable((value) => {
  medias.value.unshift({ type: 'video', value, createdAt: new Date() });
});

async function refreshDevices() {
  const active = stream.value;
  if (!active || !navigator.mediaDevices.enumerateDevices) {
    return;
  }

  try {
    const list = await navigator.mediaDevices.enumerateDevices();
    if (active === stream.value) {
      devices.value = list;
    }
  }
  catch {
    // A blocked device list should not interrupt an active preview.
    devices.value = [];
  }
}

function stop() {
  const active = stream.value;
  stream.value = undefined;
  active?.getTracks().forEach(track => track.stop());
}

async function start() {
  if (!isSupported || pending.value || disposed) {
    return;
  }

  pending.value = true;
  error.value = '';
  stop();
  try {
    const active = await navigator.mediaDevices.getUserMedia({
      video: currentCamera.value ? { deviceId: currentCamera.value } : true,
      audio: includeAudio.value && (currentMicrophone.value ? { deviceId: currentMicrophone.value } : true),
    });

    if (disposed) {
      active.getTracks().forEach(track => track.stop());
      return;
    }

    stream.value = active;
    currentCamera.value = active.getVideoTracks()[0]?.getSettings?.().deviceId;
    currentMicrophone.value = active.getAudioTracks()[0]?.getSettings?.().deviceId;
    active.getVideoTracks()[0]?.addEventListener('ended', () => {
      if (active === stream.value) {
        stop();
        error.value = 'Camera disconnected. Reconnect it and try again.';
      }
    }, { once: true });
    refreshDevices();
  }
  catch (cause) {
    stop();
    const name = cause instanceof Error || cause instanceof DOMException ? cause.name : '';
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      error.value = 'Access blocked. Check camera and microphone permissions in your browser and system settings, then try again.';
    }
    else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
      error.value = includeAudio.value
        ? 'Camera or microphone not found. Connect a camera and microphone, or turn off audio and try again.'
        : 'Camera not found. Connect a camera and try again.';
    }
    else {
      error.value = 'Could not start the camera. Close other apps using it and try again.';
    }
  }
  finally {
    pending.value = false;
  }
}

if (isSupported && typeof navigator.mediaDevices.addEventListener === 'function') {
  useEventListener(navigator.mediaDevices, 'devicechange', refreshDevices);
}

function takeScreenshot() {
  if (!video.value?.videoWidth || !video.value.videoHeight) {
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.width = video.value.videoWidth;
  canvas.height = video.value.videoHeight;
  canvas.getContext('2d')?.drawImage(video.value, 0, 0);
  const image = canvas.toDataURL('image/png');

  medias.value.unshift({ type: 'image', value: image, createdAt: new Date() });
}

watchEffect(() => {
  if (video.value && stream.value) {
    video.value.srcObject = stream.value;
  }
});

onBeforeUnmount(() => {
  disposed = true;
  stop();
});

function downloadMedia({ type, value, createdAt }: Media) {
  const link = document.createElement('a');
  link.href = value;
  link.download = `${type}-${createdAt.getTime()}.${type === 'image' ? 'png' : 'webm'}`;
  link.click();
}
</script>

<template>
  <div>
    <c-card v-if="!isSupported" role="status">
      Camera access requires HTTPS or localhost and a browser that supports webcam capture.
    </c-card>

    <c-card v-else-if="!stream" text-center>
      <p>Start the webcam to preview your camera. Recording starts only when you choose Start recording.</p>
      <label>
        <input v-model="includeAudio" type="checkbox" :disabled="pending">
        Include microphone audio
      </label>
      <c-alert v-if="error" role="alert" mt-4 text-left>
        {{ error }}
      </c-alert>
      <div mt-4 flex justify-center>
        <c-button type="primary" :disabled="pending" @click="start">
          {{ pending ? 'Waiting for camera access…' : 'Start webcam' }}
        </c-button>
      </div>
    </c-card>

    <c-card v-else>
      <div v-if="recordingState === 'stopped'" flex flex-col gap-2>
        <c-select
          v-if="cameras.length"
          :value="currentCamera"
          label-position="left"
          label-width="60px"
          label="Video:"
          :options="cameras.map(({ deviceId, label }) => ({ value: deviceId, label }))"
          placeholder="Select camera"
          @update:value="currentCamera = $event; start()"
        />
        <c-select
          v-if="currentMicrophone && microphones.length > 0"
          :value="currentMicrophone"
          label="Audio:"
          label-position="left"
          label-width="60px"
          :options="microphones.map(({ deviceId, label }) => ({ value: deviceId, label }))"
          placeholder="Select microphone"
          @update:value="currentMicrophone = $event; start()"
        />
      </div>

      <div>
        <c-button v-if="recordingState === 'stopped'" mt-3 @click="stop">
          Stop webcam
        </c-button>
        <div my-2>
          <video ref="video" autoplay controls muted playsinline max-h-full w-full />
        </div>

        <div flex items-center justify-between gap-2>
          <c-button @click="takeScreenshot">
            <span mr-2> <icon-mdi-camera /></span>
            Take screenshot
          </c-button>

          <div v-if="isRecordingSupported" flex justify-center gap-2>
            <c-button v-if="recordingState === 'stopped'" @click="startRecording">
              <span mr-2> <icon-mdi-video /></span>
              Start recording
            </c-button>

            <c-button v-if="recordingState === 'recording'" @click="pauseRecording">
              <span mr-2> <icon-mdi-pause /></span>
              Pause
            </c-button>

            <c-button v-if="recordingState === 'paused'" @click="resumeRecording">
              <span mr-2> <icon-mdi-play /></span>
              Resume
            </c-button>

            <c-button v-if="recordingState !== 'stopped'" type="error" @click="stopRecording">
              <span mr-2> <icon-mdi-record /></span>
              Stop
            </c-button>
          </div>
          <div v-else italic op-60>
            Video recording is not supported in your browser
          </div>
        </div>
      </div>
    </c-card>

    <div grid grid-cols-2 mt-5 gap-2>
      <c-card v-for="({ type, value, createdAt }, index) in medias" :key="index">
        <img v-if="type === 'image'" :src="value" max-h-full w-full alt="screenshot">

        <video v-else :src="value" controls max-h-full w-full />

        <div flex items-center justify-between>
          <div font-bold>
            {{ type === 'image' ? 'Screenshot' : 'Video' }}
          </div>

          <div flex gap-2>
            <c-button :aria-label="`Download ${type === 'image' ? 'screenshot' : 'video'} ${index + 1}`" @click="downloadMedia({ type, value, createdAt })">
              <icon-mdi-download />
            </c-button>

            <c-button :aria-label="`Delete ${type === 'image' ? 'screenshot' : 'video'} ${index + 1}`" @click="medias = medias.filter((_ignored, i) => i !== index)">
              <icon-mdi-delete-outline />
            </c-button>
          </div>
        </div>
      </c-card>
    </div>
  </div>
</template>
