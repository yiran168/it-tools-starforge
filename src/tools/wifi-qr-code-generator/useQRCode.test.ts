import { expect, it } from 'vitest';
import { getQrCodeText } from './useQRCode';

const wifi = {
  ssid: 'Cafe;WiFi',
  password: 'a,b:c',
  encryption: 'WPA',
  eapMethod: 'TLS',
  isHiddenSSID: true,
  eapAnonymous: false,
  eapIdentity: 'A;B',
} as const;

it('escapes delimiters and terminates hidden fields, including open networks', () => {
  expect(getQrCodeText(wifi)).toBe('WIFI:S:Cafe\\;WiFi;T:WPA;P:a\\,b\\:c;H:true;;');
  expect(getQrCodeText({ ...wifi, encryption: 'nopass' })).toBe('WIFI:S:Cafe\\;WiFi;T:nopass;H:true;;');
});

it('omits unset optional EAP fields and rejects incomplete settings', () => {
  const eap = { ...wifi, encryption: 'WPA2-EAP' } as const;
  expect(getQrCodeText(eap)).toBe('WIFI:S:Cafe\\;WiFi;T:WPA2-EAP;P:a\\,b\\:c;E:TLS;I:A\\;B;H:true;;');
  expect(getQrCodeText({ ...eap, eapMethod: 'PEAP' })).toBeNull();
  expect(getQrCodeText({ ...wifi, password: '' })).toBeNull();
  expect(getQrCodeText({ ...wifi, ssid: '' })).toBeNull();
});
