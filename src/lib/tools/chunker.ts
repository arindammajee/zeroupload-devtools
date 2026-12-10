import { estimateTokens } from './tokens';

export type ChunkUnit = 'tokens' | 'chars';
export type SplitStrategy = 'recursive' | 'sentences' | 'fixed';

export interface ChunkOptions {
  chunkSize: number;
  overlap: number;
  unit: ChunkUnit;
  strategy: SplitStrategy;
}

export interface TextChunk {
  index: number;
  text: string;
  chars: number;
  tokens: number;
  overlapText: string;
}

export interface ChunkSummary {
  chunks: TextChunk[];
  totalChunks: number;
  avgTokens: number;
  minTokens: number;
  maxTokens: number;
}

function measure(text: string, unit: ChunkUnit): number {
  return unit === 'tokens' ? estimateTokens(text) : [...text].length;
}

function splitUnits(text: string, strategy: SplitStrategy): string[] {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];
  if (strategy === 'fixed') {
    return normalized.split(/\s+/).filter(Boolean);
  }
  if (strategy === 'sentences') {
    return normalized
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  // recursive: paragraphs first, then sentences
  const paragraphs = normalized.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const units: string[] = [];
  for (const para of paragraphs) {
    const sentences = para.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
    units.push(...sentences);
  }
  return units;
}

function takeTail(text: string, target: number, unit: ChunkUnit): string {
  if (target <= 0 || !text) return '';
  if (unit === 'chars') {
    const chars = [...text];
    return chars.slice(Math.max(0, chars.length - target)).join('').trimStart();
  }
  const words = text.split(/\s+/).filter(Boolean);
  const picked: string[] = [];
  for (let i = words.length - 1; i >= 0; i -= 1) {
    picked.unshift(words[i]);
    if (estimateTokens(picked.join(' ')) >= target) break;
  }
  return picked.join(' ');
}

export function splitIntoChunks(text: string, options: ChunkOptions): ChunkSummary {
  const chunkSize = Math.max(10, Math.floor(options.chunkSize));
  const overlap = Math.max(0, Math.min(chunkSize - 1, Math.floor(options.overlap)));
  const pieces = splitUnits(text, options.strategy);

  if (pieces.length === 0) {
    return { chunks: [], totalChunks: 0, avgTokens: 0, minTokens: 0, maxTokens: 0 };
  }

  const chunks: TextChunk[] = [];
  let current = '';
  let currentOverlap = '';

  const flush = () => {
    const trimmed = current.trim();
    if (!trimmed) return;
    chunks.push({
      index: chunks.length,
      text: trimmed,
      chars: [...trimmed].length,
      tokens: estimateTokens(trimmed),
      overlapText: currentOverlap,
    });
  };

  for (const piece of pieces) {
    const candidate = current ? `${current} ${piece}` : piece;
    if (current && measure(candidate, options.unit) > chunkSize) {
      flush();
      const tail = takeTail(current, overlap, options.unit);
      currentOverlap = tail;
      current = tail ? `${tail} ${piece}` : piece;
    } else {
      current = candidate;
    }
  }
  flush();

  const tokenCounts = chunks.map((c) => c.tokens);
  const totalTokens = tokenCounts.reduce((a, b) => a + b, 0);

  return {
    chunks,
    totalChunks: chunks.length,
    avgTokens: chunks.length > 0 ? Math.round(totalTokens / chunks.length) : 0,
    minTokens: chunks.length > 0 ? Math.min(...tokenCounts) : 0,
    maxTokens: chunks.length > 0 ? Math.max(...tokenCounts) : 0,
  };
}
