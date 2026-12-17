import QRCode from 'qrcode';

export type QrLevel = 'L' | 'M' | 'Q' | 'H';

export interface WifiInput {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}

function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

export function wifiPayload(input: WifiInput): string {
  const ssid = escapeWifi(input.ssid);
  if (input.encryption === 'nopass') {
    return `WIFI:T:nopass;S:${ssid};${input.hidden ? 'H:true;' : ''};`;
  }
  const password = escapeWifi(input.password);
  return `WIFI:T:${input.encryption};S:${ssid};P:${password};${input.hidden ? 'H:true;' : ''};`;
}

export async function qrSvg(text: string, level: QrLevel = 'M'): Promise<string> {
  return QRCode.toString(text, {
    type: 'svg',
    errorCorrectionLevel: level,
    margin: 2,
    width: 256,
    color: { dark: '#1c1915', light: '#ffffff' },
  });
}

export async function qrPngDataUrl(text: string, level: QrLevel = 'M'): Promise<string> {
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: level,
    margin: 2,
    width: 512,
    color: { dark: '#1c1915', light: '#ffffff' },
  });
}
