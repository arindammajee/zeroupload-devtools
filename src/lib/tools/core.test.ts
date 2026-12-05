import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { decodeUtf8, encodeUtf8 } from './base64';
import { convertCase } from './case';
import { contrastRatio, formatHex, formatHsl, formatRgb, parseColor } from './color';
import { asTable, csvToJson, detectDelimiter, jsonToCsv, parseCsv, quoteIdent, suggestQueries } from './csv';
import { diffLines, diffWords } from './diff';
import { hashUtf8, md5 } from './hash';
import { formatJson, indexToLineColumn, sortJsonKeys } from './json';
import { decodeJwt, sampleToken } from './jwt';
import { generateLorem } from './lorem';
import { generatePassword, passwordEntropy } from './password';
import { qrSvg, wifiPayload } from './qr';
import { testRegex } from './regex';
import { formatSqlCell } from './sql';
import { estimateTokens, formatUsd, tokenCost } from './tokens';
import { describeInstant, detectUnit, partsToEpochMs, toEpochMs } from './unix';
import { decodeUrl, encodeUrl } from './url';
import { generateUuids, uuidV4, uuidV7 } from './uuid';
import { ARCH_SKETCHES, estimateVram } from './vram';
import { countText } from './words';

describe('json', () => {
  it('pretty-prints, minifies, and sorts keys', () => {
    const pretty = formatJson('{"b":1,"a":{"d":1,"c":2}}', { mode: 'pretty', indent: 2, sortKeys: true });
    expect(pretty.ok).toBe(true);
    if (!pretty.ok) return;
    expect(pretty.output.startsWith('{\n  "a"')).toBe(true);
    expect(pretty.output).toContain('"c"');
    const mini = formatJson(pretty.output, { mode: 'mini', sortKeys: true });
    expect(mini).toEqual({ ok: true, output: '{"a":{"c":2,"d":1},"b":1}' });
  });

  it('keeps array order while sorting objects', () => {
    expect(sortJsonKeys({ b: [2, 1], a: 1 })).toEqual({ a: 1, b: [2, 1] });
  });

  it('reports a line and column for invalid JSON', () => {
    const result = formatJson('{\n  "a":\n}', { mode: 'pretty' });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.line).toBeGreaterThan(1);
    expect(result.column).toBeGreaterThan(0);
    expect(indexToLineColumn('a\nb', 2)).toEqual({ line: 2, column: 1 });
  });
});

describe('base64 and url', () => {
  it('round-trips unicode and the url-safe alphabet', () => {
    const encoded = encodeUtf8('héllo 😀 >>', true);
    expect(encoded).not.toMatch(/[+/=]/);
    expect(decodeUtf8(encoded, true)).toBe('héllo 😀 >>');
    expect(decodeUtf8(encodeUtf8('hello', false), false)).toBe('hello');
  });

  it('encodes and decodes URL components', () => {
    expect(encodeUrl('a b/c', 'component')).toEqual({ ok: true, output: 'a%20b%2Fc' });
    expect(decodeUrl('a+b%2F', 'component', true)).toEqual({ ok: true, output: 'a b/' });
    expect(decodeUrl('%', 'component', false).ok).toBe(false);
    expect(encodeUrl('https://example.com/a b', 'uri').output).toBe('https://example.com/a%20b');
  });
});

describe('jwt', () => {
  const future = sampleToken({ sub: 'demo', name: 'A. River', iat: 1710000000, exp: 1893456000 });
  const expired = sampleToken({ sub: 'old', exp: 1600000000 });

  it('decodes a payload and reports a future expiry', () => {
    const result = decodeJwt(future, Date.UTC(2026, 11, 5));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.payloadText).toContain('A. River');
    expect(result.expiry.kind).toBe('valid');
    expect(result.signature).toBe('not-verified');
  });

  it('marks an expired token and a missing exp claim', () => {
    const past = decodeJwt(expired, Date.UTC(2026, 11, 5));
    expect(past.ok && past.expiry.kind).toBe('expired');
    const open = decodeJwt(sampleToken({ sub: 'open' }), Date.UTC(2026, 11, 5));
    expect(open.ok && open.expiry.kind).toBe('none');
    expect(decodeJwt('nope').ok).toBe(false);
  });
});

describe('hash', () => {
  it('matches Node crypto for MD5 and SHA-256', async () => {
    for (const text of ['', 'abc', 'The quick brown fox jumps over the lazy dog', 'héllo']) {
      expect(md5(text)).toBe(createHash('md5').update(text).digest('hex'));
    }
    const hashes = await hashUtf8('abc');
    expect(hashes['SHA-256']).toBe(createHash('sha256').update('abc').digest('hex'));
    expect(hashes['SHA-1']).toBe(createHash('sha1').update('abc').digest('hex'));
    expect(hashes['SHA-512']).toBe(createHash('sha512').update('abc').digest('hex'));
    expect(hashes.MD5).toBe(md5('abc'));
  });
});

describe('uuid and password', () => {
  it('builds version 4 and version 7 ids', () => {
    expect(uuidV4()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    const now = 0x0186a8c00000;
    const id = uuidV7(now);
    const hex = id.replace(/-/g, '');
    expect(Number(BigInt(`0x${hex.slice(0, 12)}`))).toBe(now);
    expect(hex[12]).toBe('7');
    expect('89ab').toContain(hex[16]);
    const bulk = generateUuids('v4', 5);
    expect(new Set(bulk).size).toBe(5);
  });

  it('builds a password from the requested alphabet', () => {
    let n = 0;
    const bytes = [10, 20, 30, 40, 50, 60, 70, 80, 1, 2, 3, 4];
    const password = generatePassword(
      { length: 8, lower: true, upper: true, digits: true, symbols: false, avoidAmbiguous: true },
      () => bytes[n++] ?? 0,
    );
    expect(password).toHaveLength(8);
    expect(password).toMatch(/[a-z]/);
    expect(password).toMatch(/[A-Z]/);
    expect(password).toMatch(/[2-9]/);
    expect(passwordEntropy(10, 2)).toBe(10);
  });
});

describe('text tools', () => {
  it('converts case across boundaries', () => {
    expect(convertCase('parseURLValue', 'snake')).toBe('parse_url_value');
    expect(convertCase('hello_world', 'camel')).toBe('helloWorld');
    expect(convertCase('hello world', 'kebab')).toBe('hello-world');
    expect(convertCase('hello world', 'constant')).toBe('HELLO_WORLD');
    expect(convertCase('hello world', 'title')).toBe('Hello World');
    expect(convertCase('HELLO. there', 'sentence')).toBe('Hello. There');
  });

  it('counts words and reading time', () => {
    const counts = countText('Hello world.\n\nSecond line.');
    expect(counts.words).toBe(4);
    expect(counts.sentences).toBe(2);
    expect(counts.paragraphs).toBe(2);
    expect(counts.readingLabel).toBe('Under a minute');
    expect(countText('').words).toBe(0);
    expect(Array.from('😀')).toHaveLength(1);
    expect(countText('😀').characters).toBe(1);
  });

  it('lists regex matches and groups', () => {
    const result = testRegex('(?<word>\\w+)-(\\d+)', 'g', 'id-12 and id-7');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.matches).toHaveLength(2);
    expect(result.matches[0]?.groups).toEqual(['id', '12']);
    expect(result.matches[0]?.named.word).toBe('id');
    expect(testRegex('(', '', 'a').ok).toBe(false);
  });

  it('diffs a replaced line and a replaced word', () => {
    const rows = diffLines('a\nb\nc\n', 'a\nx\nc\n');
    expect(rows.map((row) => row.kind)).toEqual(['context', 'replace', 'context']);
    expect(rows[1]?.before).toBe('b');
    expect(rows[1]?.after).toBe('x');
    const words = diffWords('hello world', 'hello there');
    expect(words.map((span) => span.type)).toEqual(['equal', 'delete', 'insert']);
    expect(words[1]?.text.trim()).toBe('world');
  });
});

describe('color, time, lorem, csv', () => {
  it('converts colors and measures black on white', () => {
    const red = parseColor('#f00');
    expect(red).toMatchObject({ r: 255, g: 0, b: 0 });
    expect(formatHex(parseColor('rgb(255, 0, 0)')!)).toBe('#ff0000');
    expect(formatRgb(parseColor('#fff')!)).toBe('rgb(255, 255, 255)');
    expect(formatHsl(parseColor('hsl(0, 100%, 50%)')!)).toContain('hsl(');
    const ratio = contrastRatio(parseColor('#000')!, parseColor('#fff')!);
    expect(ratio).toBeCloseTo(21, 5);
  });

  it('converts the unix epoch and a UTC date', () => {
    expect(detectUnit(1700000000)).toBe('s');
    expect(detectUnit(1700000000000)).toBe('ms');
    const parsed = toEpochMs('0', 's');
    expect(parsed.ok && describeInstant(parsed.ms, 0).isoUtc).toBe('1970-01-01T00:00:00.000Z');
    expect(partsToEpochMs({ year: 1970, month: 1, day: 1, hour: 0, minute: 0, second: 0 }, true)).toBe(0);
  });

  it('generates a stable word count of lorem', () => {
    expect(generateLorem('words', 5, () => 0).split(/\s+/)).toHaveLength(5);
    expect(generateLorem('paragraphs', 2, () => 0).split('\n\n')).toHaveLength(2);
  });

  it('parses quoted CSV and round-trips JSON', () => {
    expect(detectDelimiter('a;b;c')).toBe(';');
    const table = asTable(parseCsv('name,age\n"A, B",3\n'), true);
    expect(table.headers).toEqual(['name', 'age']);
    expect(table.rows).toEqual([['A, B', '3']]);
    const csv = jsonToCsv('[{"a":1,"b":"x,y"}]');
    expect(csv.ok && csv.output).toBe('a,b\n1,"x,y"\n');
    const json = csvToJson('name,note\nAda,"hello, world"\n', true);
    expect(json.ok && JSON.parse(json.output)).toEqual([{ name: 'Ada', note: 'hello, world' }]);
    expect(quoteIdent('order "id"')).toBe('"order ""id"""');
    expect(suggestQueries(['city'])[1]?.sql).toContain('"city"');
  });
});

describe('ai estimates', () => {
  it('counts tokens monotonically and prices them', () => {
    expect(estimateTokens('')).toBe(0);
    expect(estimateTokens('hello')).toBeGreaterThan(0);
    expect(estimateTokens('hello world')).toBeGreaterThan(estimateTokens('hello'));
    expect(estimateTokens('你好')).toBeGreaterThanOrEqual(2);
    expect(tokenCost(1000, 2)).toBeCloseTo(0.002);
    expect(formatUsd(0.002)).toBe('$0.0020');
  });

  it('estimates 8B fp16 weights and a half-gibibyte cache', () => {
    const sketch = ARCH_SKETCHES.find((item) => item.id === 'llama-8b');
    expect(sketch).toBeTruthy();
    const estimate = estimateVram({
      paramsBillion: 8,
      precision: 'fp16',
      contextLength: 4096,
      batchSize: 1,
      layers: 32,
      kvHeads: 8,
      headDim: 128,
      overheadFraction: 0,
    });
    expect(estimate.weightsGib).toBeCloseTo((8e9 * 2) / 1024 ** 3, 5);
    expect(estimate.kvGib).toBeCloseTo(0.5, 5);
  });
});

describe('sql cells', () => {
  it('prints Arrow big-number sums and leaves raw bytes alone', () => {
    const sum = Object.assign(new Uint8Array([220, 0, 0, 0]), {
      signed: true,
      toString() {
        return '220';
      },
    });
    expect(formatSqlCell(sum)).toBe('220');
    expect(formatSqlCell(new Uint8Array([1, 2, 3, 4]))).toBe('[4 bytes]');
    expect(formatSqlCell(2n)).toBe('2');
  });
});

describe('qr', () => {
  it('builds a wifi payload and an svg', async () => {
    expect(wifiPayload({ ssid: 'lab', password: 'a;b', encryption: 'WPA', hidden: false })).toBe(
      'WIFI:T:WPA;S:lab;P:a\\;b;;',
    );
    const svg = await qrSvg('https://devtools.example', 'M');
    expect(svg).toContain('<svg');
  });
});
