export interface TextCounts {
  words: number;
  characters: number;
  codeUnits: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingMinutes: number;
  readingLabel: string;
}

const WORDS_PER_MINUTE = 220;

export function countText(text: string): TextCounts {
  const characters = Array.from(text).length;
  const codeUnits = text.length;
  const charactersNoSpaces = Array.from(text.replace(/\s/g, '')).length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const sentences = text.trim() ? text.split(/[.!?]+/).filter((part) => part.trim()).length : 0;
  const paragraphs = text.trim() ? text.split(/\n\s*\n/).filter((part) => part.trim()).length : 0;
  const lines = text.length === 0 ? 0 : text.split(/\n/).length;
  const readingMinutes = words / WORDS_PER_MINUTE;
  return {
    words,
    characters,
    codeUnits,
    charactersNoSpaces,
    sentences,
    paragraphs,
    lines,
    readingMinutes,
    readingLabel: formatReadingTime(words),
  };
}

export function formatReadingTime(words: number): string {
  if (words === 0) return '0 min';
  const minutes = words / WORDS_PER_MINUTE;
  if (minutes < 1) return 'Under a minute';
  const rounded = Math.max(1, Math.round(minutes));
  return `${rounded} min`;
}
