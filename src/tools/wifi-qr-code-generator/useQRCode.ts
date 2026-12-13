import { type MaybeRef, get } from '@vueuse/core';
import type { QRCodeToDataURLOptions } from 'qrcode';
import { computed, ref } from 'vue';
import { useQRCode } from '../qr-code-generator/useQRCode';

export const wifiEncryptions = ['WEP', 'WPA', 'nopass', 'WPA2-EAP'] as const;
export type WifiEncryption = typeof wifiEncryptions[number];

// @see https://en.wikipedia.org/wiki/Extensible_Authentication_Protocol
// for a list of available EAP methods. There are a lot (40!) of them.
export const EAPMethods = [
  'MD5',
  'POTP',
  'GTC',
  'TLS',
  'IKEv2',
  'SIM',
  'AKA',
  'AKA\'',
  'TTLS',
  'PWD',
  'LEAP',
  'PSK',
  'FAST',
  'TEAP',
  'EKE',
  'NOOB',
  'PEAP',
] as const;
export type EAPMethod = typeof EAPMethods[number];

export const EAPPhase2Methods = [
  'None',
  'MSCHAPV2',
] as const;
export type EAPPhase2Method = typeof EAPPhase2Methods[number];

interface IWifiQRCodeOptions {
  ssid: MaybeRef<string>
  password: MaybeRef<string>
  eapMethod: MaybeRef<EAPMethod>
  isHiddenSSID: MaybeRef<boolean>
  eapAnonymous: MaybeRef<boolean>
  eapIdentity: MaybeRef<string>
  eapPhase2Method: MaybeRef<EAPPhase2Method>
  color: { foreground: MaybeRef<string>; background: MaybeRef<string> }
  options?: QRCodeToDataURLOptions
}

interface GetQrCodeTextOptions {
  ssid: string
  password: string
  encryption: WifiEncryption
  eapMethod: EAPMethod
  isHiddenSSID: boolean
  eapAnonymous: boolean
  eapIdentity: string
  eapPhase2Method?: EAPPhase2Method
}

function escapeString(str: string) {
  // replaces \, ;, ,, " and : with the same character preceded by a backslash
  return str.replace(/([\\;,:"])/g, '\\$1');
}

export function getQrCodeText(options: GetQrCodeTextOptions): string | null {
  const { ssid, password, encryption, eapMethod, isHiddenSSID, eapAnonymous, eapIdentity, eapPhase2Method } = options;
  if (!ssid) {
    return null;
  }
  const fields = [`S:${escapeString(ssid)}`, `T:${encryption}`];
  if (encryption !== 'nopass') {
    if (!password) {
      return null;
    }
    fields.push(`P:${escapeString(password)}`);
  }
  if (encryption === 'WPA2-EAP') {
    if (!eapMethod || (!eapIdentity && !eapAnonymous) || (eapMethod === 'PEAP' && !eapPhase2Method)) {
      return null;
    }
    fields.push(`E:${eapMethod}`);
    if (eapPhase2Method && eapPhase2Method !== 'None') {
      fields.push(`PH2:${eapPhase2Method}`);
    }
    fields.push(eapAnonymous ? 'A:anon' : `I:${escapeString(eapIdentity)}`);
  }
  if (isHiddenSSID) {
    fields.push('H:true');
  }
  return `WIFI:${fields.join(';')};;`;
}

export function useWifiQRCode({
  ssid,
  password,
  eapMethod,
  isHiddenSSID,
  eapAnonymous,
  eapIdentity,
  eapPhase2Method,
  color: { background, foreground },
  options,
}: IWifiQRCodeOptions) {
  const encryption = ref<WifiEncryption>('WPA');
  const text = computed(() => getQrCodeText({
    ssid: get(ssid),
    password: get(password),
    encryption: get(encryption),
    eapMethod: get(eapMethod),
    isHiddenSSID: get(isHiddenSSID),
    eapAnonymous: get(eapAnonymous),
    eapIdentity: get(eapIdentity),
    eapPhase2Method: get(eapPhase2Method),
  }) ?? '');

  return {
    ...useQRCode({ text, color: { background, foreground }, options, includeSvg: true }),
    encryption,
  };
}
