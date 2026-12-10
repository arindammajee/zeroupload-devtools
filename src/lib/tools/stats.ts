export interface HistogramBin {
  start: number;
  end: number;
  count: number;
}

export interface DescriptiveStats {
  count: number;
  sum: number;
  mean: number;
  median: number;
  modes: number[];
  min: number;
  max: number;
  range: number;
  variancePop: number;
  varianceSample: number;
  stdDevPop: number;
  stdDevSample: number;
  q1: number;
  q3: number;
  iqr: number;
  p95: number;
  p99: number;
  histogram: HistogramBin[];
}

export function parseNumberSeries(raw: string): { values: number[]; ignored: number } {
  const tokens = raw
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  const values: number[] = [];
  let ignored = 0;
  for (const token of tokens) {
    const num = Number(token);
    if (Number.isFinite(num)) {
      values.push(num);
    } else {
      ignored += 1;
    }
  }
  return { values, ignored };
}

export function quantile(sorted: number[], p: number): number {
  if (sorted.length === 0) return Number.NaN;
  if (sorted.length === 1) return sorted[0];
  const clamped = Math.max(0, Math.min(1, p));
  const index = clamped * (sorted.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  const weight = index - lower;
  return sorted[lower] * (1 - weight) + sorted[upper] * weight;
}

export function computeHistogram(sorted: number[], binCount?: number): HistogramBin[] {
  if (sorted.length === 0) return [];
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const count = Math.max(1, Math.min(24, binCount ?? Math.ceil(Math.log2(sorted.length) + 1)));

  if (min === max) {
    return [{ start: min, end: max, count: sorted.length }];
  }

  const width = (max - min) / count;
  const bins: HistogramBin[] = Array.from({ length: count }, (_, i) => ({
    start: min + i * width,
    end: i === count - 1 ? max : min + (i + 1) * width,
    count: 0,
  }));

  for (const value of sorted) {
    const idx = Math.min(count - 1, Math.floor((value - min) / width));
    bins[idx].count += 1;
  }
  return bins;
}

export function computeDescriptiveStats(values: number[], binCount?: number): DescriptiveStats | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / count;
  const min = sorted[0];
  const max = sorted[count - 1];
  const range = max - min;

  let sqDiffSum = 0;
  const freq = new Map<number, number>();
  let maxFreq = 0;
  for (const v of sorted) {
    const diff = v - mean;
    sqDiffSum += diff * diff;
    const f = (freq.get(v) ?? 0) + 1;
    freq.set(v, f);
    if (f > maxFreq) maxFreq = f;
  }

  const modes: number[] = [];
  if (maxFreq > 1) {
    for (const [v, f] of freq.entries()) {
      if (f === maxFreq) modes.push(v);
    }
  }

  const variancePop = sqDiffSum / count;
  const varianceSample = count > 1 ? sqDiffSum / (count - 1) : 0;
  const q1 = quantile(sorted, 0.25);
  const median = quantile(sorted, 0.5);
  const q3 = quantile(sorted, 0.75);

  return {
    count,
    sum,
    mean,
    median,
    modes,
    min,
    max,
    range,
    variancePop,
    varianceSample,
    stdDevPop: Math.sqrt(variancePop),
    stdDevSample: Math.sqrt(varianceSample),
    q1,
    q3,
    iqr: q3 - q1,
    p95: quantile(sorted, 0.95),
    p99: quantile(sorted, 0.99),
    histogram: computeHistogram(sorted, binCount),
  };
}
