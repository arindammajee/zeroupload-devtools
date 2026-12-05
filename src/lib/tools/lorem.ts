const WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
  'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim',
  'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip',
  'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint', 'occaecat', 'cupidatat',
  'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum',
];

export type LoremUnit = 'words' | 'sentences' | 'paragraphs';

export function generateLorem(
  unit: LoremUnit,
  count: number,
  random: () => number = Math.random,
): string {
  const total = clampCount(unit, count);
  if (unit === 'words') return takeWords(total).join(' ');
  if (unit === 'sentences') {
    return Array.from({ length: total }, () => makeSentence(random)).join(' ');
  }
  return Array.from({ length: total }, () => {
    const length = 4 + Math.floor(random() * 3);
    return Array.from({ length }, () => makeSentence(random)).join(' ');
  }).join('\n\n');
}

function clampCount(unit: LoremUnit, count: number): number {
  const max = unit === 'words' ? 500 : 100;
  return Math.max(1, Math.min(max, Math.floor(count) || 1));
}

function takeWords(count: number): string[] {
  return Array.from({ length: count }, (_, index) => WORDS[index % WORDS.length] ?? 'lorem');
}

function makeSentence(random: () => number): string {
  const length = 8 + Math.floor(random() * 7);
  const words = Array.from({ length }, () => WORDS[Math.floor(random() * WORDS.length)] ?? 'lorem');
  const first = words[0] ?? 'lorem';
  words[0] = first.charAt(0).toUpperCase() + first.slice(1);
  return `${words.join(' ')}.`;
}
