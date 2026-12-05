export interface SqlCellTable {
  columns: string[];
  rows: string[][];
  total: number;
  truncated: boolean;
}

export const SQL_ROW_LIMIT = 500;

export function formatSqlCell(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (typeof value === 'bigint') return value.toString();
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object') {
    // DuckDB HUGEINT / DECIMAL values arrive as Arrow big-number views. They are
    // typed arrays, and their toString() is the decimal text, not a byte dump.
    const bigNum = value as { signed?: boolean; toString?: () => string };
    if (typeof bigNum.signed === 'boolean' && typeof bigNum.toString === 'function') {
      const text = bigNum.toString();
      if (text && !text.startsWith('[object')) return text;
    }
    if (ArrayBuffer.isView(value)) return `[${(value as ArrayBufferView).byteLength} bytes]`;
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

export function limitSqlRows(columns: string[], allRows: unknown[][], total = allRows.length): SqlCellTable {
  const sliced = allRows.slice(0, SQL_ROW_LIMIT);
  return {
    columns,
    rows: sliced.map((row) => columns.map((_, index) => formatSqlCell(row[index]))),
    total,
    truncated: total > SQL_ROW_LIMIT,
  };
}
