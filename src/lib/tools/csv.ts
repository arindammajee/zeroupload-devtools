export type Delimiter = ',' | '\t' | ';';

export interface CsvTable {
  /** Every row, including a header row when the file has one. */
  rows: string[][];
  delimiter: Delimiter;
  truncated: boolean;
}

export function asTable(table: Pick<CsvTable, 'rows'>, firstRowIsHeader: boolean): { headers: string[]; rows: string[][] } {
  if (table.rows.length === 0) return { headers: [], rows: [] };
  const width = table.rows.reduce((max, row) => Math.max(max, row.length), 0);
  if (!firstRowIsHeader) {
    return {
      headers: Array.from({ length: width }, (_, index) => `Column ${index + 1}`),
      rows: table.rows,
    };
  }
  const [first, ...rest] = table.rows;
  return {
    headers: (first ?? []).map((cell, index) => cell.trim() || `Column ${index + 1}`),
    rows: rest,
  };
}

export function detectDelimiter(text: string): Delimiter {
  const line = text.split(/\r?\n/).find((row) => row.trim()) ?? '';
  const counts: Record<Delimiter, number> = { ',': 0, '\t': 0, ';': 0 };
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') i += 1;
      else inQuotes = !inQuotes;
    } else if (!inQuotes && (char === ',' || char === '\t' || char === ';')) {
      counts[char] += 1;
    }
  }
  if (counts['\t'] > counts[','] && counts['\t'] >= counts[';']) return '\t';
  if (counts[';'] > counts[',']) return ';';
  return ',';
}

export function parseCsv(input: string, delimiter?: Delimiter, maxChars = 1_500_000): CsvTable {
  const truncated = input.length > maxChars;
  const source = truncated ? input.slice(0, maxChars) : input;
  const sep = delimiter ?? detectDelimiter(source);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (inQuotes) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      inQuotes = true;
      continue;
    }
    if (char === sep) {
      row.push(field);
      field = '';
      continue;
    }
    if (char === '\n' || char === '\r') {
      if (char === '\r' && source[i + 1] === '\n') i += 1;
      row.push(field);
      field = '';
      if (row.some((cell) => cell !== '') || rows.length > 0) rows.push(row);
      row = [];
      continue;
    }
    field += char;
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  const width = rows.reduce((max, current) => Math.max(max, current.length), 0);
  const padded = rows.map((current) => {
    const next = current.slice();
    while (next.length < width) next.push('');
    return next;
  });
  return { rows: padded, delimiter: sep, truncated };
}

export interface ColumnStat {
  name: string;
  filled: number;
  empty: number;
  distinct: number;
  numeric: boolean;
  min?: number;
  max?: number;
  mean?: number;
}

export function columnStats(rows: string[][], headers: string[]): ColumnStat[] {
  return headers.map((name, index) => {
    const values = rows.map((row) => row[index] ?? '');
    const filledValues = values.filter((value) => value.trim() !== '');
    const distinct = new Set(filledValues).size;
    const numbers = filledValues.map((value) => Number(value));
    const numeric = filledValues.length > 0 && numbers.every((value) => Number.isFinite(value));
    const stat: ColumnStat = {
      name,
      filled: filledValues.length,
      empty: values.length - filledValues.length,
      distinct,
      numeric,
    };
    if (numeric) {
      stat.min = Math.min(...numbers);
      stat.max = Math.max(...numbers);
      stat.mean = numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
    }
    return stat;
  });
}

export function sortRows(rows: string[][], column: number, direction: 'asc' | 'desc'): string[][] {
  const copy = rows.slice();
  copy.sort((a, b) => {
    const left = a[column] ?? '';
    const right = b[column] ?? '';
    const leftNumber = Number(left);
    const rightNumber = Number(right);
    let compared = 0;
    if (left !== '' && right !== '' && Number.isFinite(leftNumber) && Number.isFinite(rightNumber)) {
      compared = leftNumber - rightNumber;
    } else {
      compared = left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' });
    }
    return direction === 'asc' ? compared : -compared;
  });
  return copy;
}

export function filterRows(rows: string[][], query: string): string[][] {
  const needle = query.trim().toLowerCase();
  if (!needle) return rows;
  return rows.filter((row) => row.some((cell) => cell.toLowerCase().includes(needle)));
}

function escapeCell(value: string, delimiter: Delimiter): string {
  if (/["\n\r]/.test(value) || value.includes(delimiter)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function tableToCsv(headers: string[], rows: string[][], delimiter: Delimiter = ','): string {
  const lines = [headers, ...rows].map((row) => row.map((cell) => escapeCell(cell, delimiter)).join(delimiter));
  return `${lines.join('\n')}\n`;
}

export type JsonCsvResult = { ok: true; output: string } | { ok: false; error: string };

export function jsonToCsv(input: string): JsonCsvResult {
  if (!input.trim()) return { ok: false, error: 'Paste a JSON array or object.' };
  let value: unknown;
  try {
    value = JSON.parse(input);
  } catch {
    return { ok: false, error: 'That text is not valid JSON.' };
  }
  const records = Array.isArray(value) ? value : [value];
  if (records.length === 0) return { ok: true, output: '' };
  if (records.every((row) => Array.isArray(row))) {
    const rows = (records as unknown[][]).map((row) => row.map((cell) => cellToString(cell)));
    const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
    const headers = Array.from({ length: width }, (_, index) => `column_${index + 1}`);
    return { ok: true, output: tableToCsv(headers, rows) };
  }
  if (!records.every((row) => row && typeof row === 'object' && !Array.isArray(row))) {
    return { ok: false, error: 'Use an array of objects, an array of arrays, or a single object.' };
  }
  const objects = records as Record<string, unknown>[];
  const headers: string[] = [];
  for (const row of objects) {
    for (const key of Object.keys(row)) {
      if (!headers.includes(key)) headers.push(key);
    }
  }
  const rows = objects.map((row) => headers.map((key) => cellToString(row[key])));
  return { ok: true, output: tableToCsv(headers, rows) };
}

function cellToString(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return JSON.stringify(value);
}

export function csvToJson(input: string, firstRowIsHeader = true): JsonCsvResult {
  if (!input.trim()) return { ok: false, error: 'Paste CSV to convert.' };
  const table = asTable(parseCsv(input), firstRowIsHeader);
  if (!firstRowIsHeader) return { ok: true, output: JSON.stringify(table.rows, null, 2) };
  const objects = table.rows.map((row) => {
    const record: Record<string, string> = {};
    table.headers.forEach((header, index) => {
      record[header] = row[index] ?? '';
    });
    return record;
  });
  return { ok: true, output: JSON.stringify(objects, null, 2) };
}

export function quoteIdent(name: string): string {
  return `"${name.replace(/"/g, '""')}"`;
}

export interface SuggestedQuery {
  label: string;
  sql: string;
}

export function suggestQueries(headers: string[]): SuggestedQuery[] {
  const first = headers[0] ? quoteIdent(headers[0]) : '*';
  const queries: SuggestedQuery[] = [
    { label: 'Preview', sql: 'SELECT * FROM data LIMIT 25;' },
  ];
  if (headers[0]) {
    queries.push({
      label: 'Counts',
      sql: `SELECT ${first}, COUNT(*) AS n\nFROM data\nGROUP BY 1\nORDER BY n DESC;`,
    });
  }
  if (headers.length > 1) {
    queries.push({
      label: 'First columns',
      sql: `SELECT ${headers.slice(0, 3).map((header) => quoteIdent(header)).join(', ')}\nFROM data\nLIMIT 50;`,
    });
  }
  return queries;
}
