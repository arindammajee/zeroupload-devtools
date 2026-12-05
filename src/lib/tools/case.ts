export const CASE_KINDS = [
  'upper',
  'lower',
  'title',
  'sentence',
  'camel',
  'pascal',
  'snake',
  'kebab',
  'constant',
] as const;

export type CaseKind = (typeof CASE_KINDS)[number];

export function splitWords(input: string): string[] {
  return input
    .replace(/['’]/g, '')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_\-./]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.replace(/[^\p{L}\p{N}]+/gu, ''))
    .filter(Boolean);
}

function capitalize(word: string): string {
  if (!word) return '';
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export function convertCase(input: string, kind: CaseKind): string {
  if (kind === 'upper') return input.toUpperCase();
  if (kind === 'lower') return input.toLowerCase();
  if (kind === 'sentence') {
    const lower = input.toLowerCase();
    return lower.replace(/(^\s*\p{L})|([.!?]\s+\p{L})/gu, (match) => match.toUpperCase());
  }
  const words = splitWords(input);
  if (words.length === 0) return '';
  if (kind === 'title') return words.map((word) => capitalize(word)).join(' ');
  if (kind === 'camel') {
    return words.map((word, index) => (index === 0 ? word.toLowerCase() : capitalize(word))).join('');
  }
  if (kind === 'pascal') return words.map((word) => capitalize(word)).join('');
  if (kind === 'snake') return words.map((word) => word.toLowerCase()).join('_');
  if (kind === 'kebab') return words.map((word) => word.toLowerCase()).join('-');
  return words.map((word) => word.toUpperCase()).join('_');
}
