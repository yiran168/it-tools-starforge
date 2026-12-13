import { describe, expect, it } from 'vitest';
import { getDeviceReport } from './device-information.service';

const browser = {
  screen: { width: 1920, height: 1080, availWidth: 1920, availHeight: 1040, colorDepth: 24 },
  innerWidth: 1280,
  innerHeight: 900,
  devicePixelRatio: 2,
  navigator: { vendor: '', language: 'en', languages: [], platform: 'test-platform', userAgent: 'test-agent' },
};

describe('device report', () => {
  it('works without optional orientation or visual viewport APIs', () => {
    const report = getDeviceReport(browser);
    expect(report.Screen.Orientation).toBeNull();
    expect(report.Screen['Visible viewport']).toBeNull();
    expect(report.Device.Languages).toBe('en');
  });

  it('distinguishes available screen, full screen and zoomed viewport, preserving 0°', () => {
    const report = getDeviceReport({
      ...browser,
      screen: { ...browser.screen, orientation: { type: 'landscape-primary', angle: 0 } },
      visualViewport: { width: 640.1, height: 450, scale: 2 },
    });
    expect(report.Screen).toMatchObject({
      'Screen size': '1920 × 1080 CSS px',
      'Available area': '1920 × 1040 CSS px',
      'Visible viewport': '640 × 450 CSS px',
      'Viewport scale': '200%',
      'Orientation angle': '0°',
    });
  });

  it('keeps browser identifiers out of screen-only exports', () => {
    const report = getDeviceReport(browser);
    expect(JSON.stringify(report.Screen)).not.toContain('test-agent');
    expect(JSON.stringify(report)).toContain('test-agent');
  });
});
