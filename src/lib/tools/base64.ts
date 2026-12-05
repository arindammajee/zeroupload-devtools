function bytesToBinary(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return binary;
}

export function encodeBytes(bytes: Uint8Array, urlSafe = false): string {
  const encoded = btoa(bytesToBinary(bytes));
  if (!urlSafe) return encoded;
  return encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function encodeUtf8(text: string, urlSafe = false): string {
  return encodeBytes(new TextEncoder().encode(text), urlSafe);
}

export function decodeToBytes(input: string, urlSafe = false): Uint8Array {
  const cleaned = input.replace(/\s+/g, '');
  if (cleaned === '') return new Uint8Array();
  const normalized = urlSafe ? cleaned.replace(/-/g, '+').replace(/_/g, '/') : cleaned;
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) {
    throw new Error('That is not valid Base64.');
  }
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  let binary: string;
  try {
    binary = atob(normalized + pad);
  } catch {
    throw new Error('That is not valid Base64.');
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function decodeUtf8(input: string, urlSafe = false): string {
  const bytes = decodeToBytes(input, urlSafe);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('Those bytes are not valid UTF-8 text. Decode the file instead of treating it as text.');
  }
}
