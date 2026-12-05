const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/',
} as const;

const AMBIGUOUS = new Set(['0', 'O', 'o', 'I', 'l', '1', '|', '`', "'", '"']);

export interface PasswordOptions {
  length: number;
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
  avoidAmbiguous: boolean;
}

export function charsetFor(options: PasswordOptions): { charset: string; groups: string[] } {
  const groups: string[] = [];
  (Object.keys(SETS) as (keyof typeof SETS)[]).forEach((key) => {
    if (!options[key]) return;
    let chars: string = SETS[key];
    if (options.avoidAmbiguous) {
      const filtered = [...chars].filter((char) => !AMBIGUOUS.has(char)).join('');
      if (filtered.length > 0) chars = filtered;
    }
    groups.push(chars);
  });
  return { charset: groups.join(''), groups };
}

export function passwordEntropy(length: number, charsetSize: number): number {
  if (length <= 0 || charsetSize <= 1) return 0;
  return length * Math.log2(charsetSize);
}

function defaultByte(): number {
  const bytes = new Uint8Array(1);
  crypto.getRandomValues(bytes);
  return bytes[0] ?? 0;
}

/** Draws with rejection sampling so the modulo does not bias the alphabet. */
export function generatePassword(options: PasswordOptions, nextByte: () => number = defaultByte): string {
  const length = Math.max(4, Math.min(128, Math.floor(options.length) || 4));
  const { charset, groups } = charsetFor(options);
  if (!charset) throw new Error('Choose at least one character set.');
  const limit = 256 - (256 % charset.length);
  const chars: string[] = [];
  while (chars.length < length) {
    const byte = nextByte();
    if (byte < limit) chars.push(charset[byte % charset.length] ?? charset[0] ?? 'a');
  }
  if (groups.length > 1 && length >= groups.length) {
    const used = new Set<number>();
    for (const group of groups) {
      let slot = nextByte() % length;
      while (used.has(slot)) slot = (slot + 1) % length;
      used.add(slot);
      const pick = group[nextByte() % group.length] ?? group[0] ?? 'a';
      chars[slot] = pick;
    }
  }
  return chars.join('');
}
