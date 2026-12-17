import { describe, expect, it } from 'vitest';
import { splitIntoChunks } from './chunker';
import { nextCronRuns, parseCron } from './cron';
import { diffJson, diffStats, looksLikeSingleLineJson } from './diff';
import { buildJsonTree, formatJsonPath, nodeMatchesQuery } from './jsonTree';
import { computeDescriptiveStats, parseNumberSeries, quantile } from './stats';
import { estimateTrainingMemory } from './trainingMemory';
import { buildUrl, parseUrl } from './urlParser';

describe('cron explainer', () => {
  it('parses standard 5-field expressions and macros', () => {
    const res = parseCron('0 9 * * 1-5');
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.schedule.summary).toContain('09:00');
    expect(res.schedule.summary).toContain('Monday through Friday');

    const macro = parseCron('@daily');
    expect(macro.ok).toBe(true);
    if (macro.ok) expect(macro.schedule.normalized).toBe('0 0 * * *');
  });

  it('computes next UTC run times accurately', () => {
    const res = parseCron('*/15 * * * *');
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    const from = new Date('2026-01-01T00:05:00Z');
    const runs = nextCronRuns(res.schedule, 3, from, true);
    expect(runs.map((d) => d.toISOString())).toEqual([
      '2026-01-01T00:15:00.000Z',
      '2026-01-01T00:30:00.000Z',
      '2026-01-01T00:45:00.000Z',
    ]);
  });

  it('rejects invalid expressions', () => {
    expect(parseCron('').ok).toBe(false);
    expect(parseCron('* * *').ok).toBe(false);
    expect(parseCron('65 * * * *').ok).toBe(false);
  });
});

describe('url parser', () => {
  it('parses and rebuilds URLs with repeated query parameters', () => {
    const parsed = parseUrl('https://example.com:8443/search?q=hello+world&tag=a&tag=b#top');
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.parsed.hostname).toBe('example.com');
    expect(parsed.parsed.port).toBe('8443');
    expect(parsed.parsed.params).toEqual([
      { key: 'q', value: 'hello world' },
      { key: 'tag', value: 'a' },
      { key: 'tag', value: 'b' },
    ]);

    const rebuilt = buildUrl({
      ...parsed.parsed,
      params: [...parsed.parsed.params, { key: 'page', value: '2' }],
    });
    expect(rebuilt.ok).toBe(true);
    if (rebuilt.ok) expect(rebuilt.href).toContain('page=2');
  });

  it('rejects invalid URLs', () => {
    expect(parseUrl('not a url').ok).toBe(false);
    expect(parseUrl('').ok).toBe(false);
  });
});

describe('json tree', () => {
  it('builds nodes, stats, and JSONPath expressions', () => {
    const res = buildJsonTree('{"user":{"first name":"Ada"},"items":[1,2]}');
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.stats.objects).toBe(2);
    expect(res.stats.arrays).toBe(1);
    expect(formatJsonPath('$', 'first name')).toBe('$["first name"]');
    expect(formatJsonPath('$.items', 0)).toBe('$.items[0]');
    expect(nodeMatchesQuery(res.root, 'Ada')).toBe(true);
    expect(nodeMatchesQuery(res.root, 'missing-value')).toBe(false);
  });

  it('reports syntax errors cleanly', () => {
    expect(buildJsonTree('{bad json').ok).toBe(false);
  });
});

describe('descriptive statistics', () => {
  it('parses series and computes summary metrics and histogram', () => {
    const { values, ignored } = parseNumberSeries('10, 20, 30, 40, nope, 50');
    expect(values).toEqual([10, 20, 30, 40, 50]);
    expect(ignored).toBe(1);

    const stats = computeDescriptiveStats(values, 5);
    expect(stats).not.toBeNull();
    if (!stats) return;
    expect(stats.mean).toBe(30);
    expect(stats.median).toBe(30);
    expect(stats.q1).toBe(20);
    expect(stats.q3).toBe(40);
    expect(stats.iqr).toBe(20);
    expect(stats.histogram.reduce((sum, b) => sum + b.count, 0)).toBe(5);
    expect(quantile([1, 2, 3, 4], 0.5)).toBe(2.5);
  });

  it('returns null for empty series', () => {
    expect(computeDescriptiveStats([])).toBeNull();
  });
});

describe('training memory estimator', () => {
  it('estimates full fine-tuning higher than LoRA and QLoRA', () => {
    const full = estimateTrainingMemory({
      paramsBillion: 8,
      method: 'full',
      precision: 'bf16-mixed',
      optimizer: 'adamw-fp32',
      trainablePercent: 100,
      overheadPercent: 0,
    });
    const lora = estimateTrainingMemory({
      paramsBillion: 8,
      method: 'lora',
      precision: 'bf16-mixed',
      optimizer: 'adamw-fp32',
      trainablePercent: 2,
      overheadPercent: 0,
    });
    const qlora = estimateTrainingMemory({
      paramsBillion: 8,
      method: 'qlora',
      precision: 'bf16-mixed',
      optimizer: 'adamw-fp32',
      trainablePercent: 2,
      overheadPercent: 0,
    });
    expect(full.totalGib).toBeGreaterThan(lora.totalGib);
    expect(lora.totalGib).toBeGreaterThan(qlora.totalGib);
    expect(qlora.totalGib).toBeLessThan(12);
  });
});

describe('rag chunk splitter', () => {
  it('splits text into overlapping chunks and handles empty input', () => {
    const text = 'One two three four five. Six seven eight nine ten. Eleven twelve thirteen fourteen fifteen.';
    const res = splitIntoChunks(text, { chunkSize: 10, overlap: 3, unit: 'tokens', strategy: 'sentences' });
    expect(res.totalChunks).toBeGreaterThan(1);
    expect(res.chunks[1].overlapText.length).toBeGreaterThan(0);

    const empty = splitIntoChunks('   ', { chunkSize: 50, overlap: 5, unit: 'tokens', strategy: 'recursive' });
    expect(empty.totalChunks).toBe(0);
  });
});

describe('json diff', () => {
  it('expands minified JSON into multi-line diff and ignores key order when sortKeys is true', () => {
    const a = '{"b":1,"a":{"y":2,"x":1}}';
    const b = '{"a":{"x":1,"y":2},"b":1}';
    const same = diffJson(a, b, { sortKeys: true });
    expect(same.ok).toBe(true);
    if (!same.ok) return;
    expect(diffStats(same.rows)).toEqual({ added: 0, removed: 0 });
    expect(same.rows.length).toBeGreaterThan(1);

    const changed = diffJson('{"b":1,"a":2}', '{"a":3,"b":1}', { sortKeys: true });
    expect(changed.ok).toBe(true);
    if (!changed.ok) return;
    expect(diffStats(changed.rows)).toEqual({ added: 1, removed: 1 });
  });

  it('reports invalid JSON with side and location', () => {
    const res = diffJson('{"ok":true}', '{bad}');
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.side).toBe('after');
    expect(res.line).toBe(1);
  });

  it('detects single-line JSON inputs', () => {
    expect(looksLikeSingleLineJson('{"a":1}', '{"a":2}')).toBe(true);
    expect(looksLikeSingleLineJson('{\n"a":1\n}', '{"a":2}')).toBe(false);
    expect(looksLikeSingleLineJson('hello', 'world')).toBe(false);
  });
});
