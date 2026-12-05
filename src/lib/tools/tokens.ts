/**
 * Approximate GPT-style token count.
 * This is not tiktoken and is not a bill from any provider.
 *
 * - Each CJK unified ideograph, kana syllable, or hangul syllable counts as one token.
 * - A word of 1–4 letters counts as one token. Longer words count as ceil(length / 4).
 * - A run of digits counts as ceil(length / 3).
 * - Each punctuation mark counts as one token.
 * - Whitespace is not counted on its own.
 */
const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/u;

export function estimateTokens(text: string): number {
  if (!text) return 0;
  let tokens = 0;
  const pattern = /\p{L}+|\p{N}+|[^\s\p{L}\p{N}]/gu;
  for (const match of text.matchAll(pattern)) {
    const piece = match[0];
    if (!piece) continue;
    if (CJK.test(piece) && /^\p{L}+$/u.test(piece)) {
      tokens += Array.from(piece).length;
      continue;
    }
    if (/^\p{N}+$/u.test(piece)) {
      tokens += Math.ceil(piece.length / 3);
      continue;
    }
    if (/^\p{L}+$/u.test(piece)) {
      tokens += piece.length <= 4 ? 1 : Math.ceil(piece.length / 4);
      continue;
    }
    tokens += 1;
  }
  return tokens;
}

export function tokenCost(tokens: number, pricePerMillion: number): number {
  if (!Number.isFinite(tokens) || !Number.isFinite(pricePerMillion)) return 0;
  return (tokens / 1_000_000) * pricePerMillion;
}

export function formatUsd(amount: number): string {
  if (!Number.isFinite(amount)) return '$0';
  if (amount === 0) return '$0';
  if (amount < 0.0001) return `$${amount.toExponential(2)}`;
  return `$${amount.toFixed(amount < 1 ? 4 : 2)}`;
}
