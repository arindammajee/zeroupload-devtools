export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface Hsl {
  h: number;
  s: number;
  l: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function channel(value: string): number {
  return clamp(Math.round(Number(value)), 0, 255);
}

function alpha(value: string | undefined): number {
  if (value === undefined) return 1;
  const parsed = value.endsWith('%') ? Number(value.slice(0, -1)) / 100 : Number(value);
  return clamp(parsed, 0, 1);
}

function hexByte(value: number): string {
  return clamp(Math.round(value), 0, 255).toString(16).padStart(2, '0');
}

export function hexToRgba(hexBody: string): Rgba {
  const body = hexBody.length <= 4
    ? hexBody
        .split('')
        .map((char) => char + char)
        .join('')
    : hexBody;
  const r = parseInt(body.slice(0, 2), 16);
  const g = parseInt(body.slice(2, 4), 16);
  const b = parseInt(body.slice(4, 6), 16);
  const a = body.length === 8 ? parseInt(body.slice(6, 8), 16) / 255 : 1;
  return { r, g, b, a };
}

export function parseColor(input: string): Rgba | null {
  const source = input.trim();
  const hex = source.match(/^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hex?.[1]) return hexToRgba(hex[1]);
  const rgb = source.match(
    /^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*(?:[,/]\s*([\d.]+%?)\s*)?\)$/i,
  );
  if (rgb) return { r: channel(rgb[1] ?? '0'), g: channel(rgb[2] ?? '0'), b: channel(rgb[3] ?? '0'), a: alpha(rgb[4]) };
  const hsl = source.match(
    /^hsla?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)%\s*[, ]\s*([\d.]+)%\s*(?:[,/]\s*([\d.]+%?)\s*)?\)$/i,
  );
  if (hsl) {
    const converted = hslToRgb(Number(hsl[1]), Number(hsl[2]) / 100, Number(hsl[3]) / 100);
    return { ...converted, a: alpha(hsl[4]) };
  }
  return null;
}

export function rgbToHsl(r: number, g: number, b: number): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: l * 100 };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return { h: h * 60, s: s * 100, l: l * 100 };
}

export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hue = ((h % 360) + 360) % 360;
  if (s === 0) {
    const gray = Math.round(l * 255);
    return { r: gray, g: gray, b: gray };
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const convert = (t: number) => {
    let channelT = t;
    if (channelT < 0) channelT += 1;
    if (channelT > 1) channelT -= 1;
    if (channelT < 1 / 6) return p + (q - p) * 6 * channelT;
    if (channelT < 1 / 2) return q;
    if (channelT < 2 / 3) return p + (q - p) * (2 / 3 - channelT) * 6;
    return p;
  };
  return {
    r: Math.round(convert(hue / 360 + 1 / 3) * 255),
    g: Math.round(convert(hue / 360) * 255),
    b: Math.round(convert(hue / 360 - 1 / 3) * 255),
  };
}

export function formatHex(color: Rgba): string {
  const hex = `#${hexByte(color.r)}${hexByte(color.g)}${hexByte(color.b)}`;
  if (color.a >= 1) return hex;
  return `${hex}${hexByte(color.a * 255)}`;
}

export function formatRgb(color: Rgba): string {
  if (color.a >= 1) return `rgb(${color.r}, ${color.g}, ${color.b})`;
  const a = Math.round(color.a * 1000) / 1000;
  return `rgba(${color.r}, ${color.g}, ${color.b}, ${a})`;
}

export function formatHsl(color: Rgba): string {
  const hsl = rgbToHsl(color.r, color.g, color.b);
  const h = Math.round(hsl.h);
  const s = Math.round(hsl.s * 10) / 10;
  const l = Math.round(hsl.l * 10) / 10;
  if (color.a >= 1) return `hsl(${h}, ${s}%, ${l}%)`;
  const a = Math.round(color.a * 1000) / 1000;
  return `hsla(${h}, ${s}%, ${l}%, ${a})`;
}

function linearize(value: number): number {
  const channelValue = value / 255;
  return channelValue <= 0.04045 ? channelValue / 12.92 : ((channelValue + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(color: Rgba): number {
  return 0.2126 * linearize(color.r) + 0.7152 * linearize(color.g) + 0.0722 * linearize(color.b);
}

export function contrastRatio(a: Rgba, b: Rgba): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function contrastGrades(ratio: number): { normalAA: boolean; normalAAA: boolean; largeAA: boolean; largeAAA: boolean } {
  return {
    normalAA: ratio >= 4.5,
    normalAAA: ratio >= 7,
    largeAA: ratio >= 3,
    largeAAA: ratio >= 4.5,
  };
}
