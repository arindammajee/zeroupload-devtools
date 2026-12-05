import * as duckdb from '@duckdb/duckdb-wasm';
import { formatSqlCell, SQL_ROW_LIMIT, type SqlCellTable } from './sql';

export interface SqlQueryResult extends SqlCellTable {
  engine: 'duckdb-wasm';
}

let databasePromise: Promise<duckdb.AsyncDuckDB> | null = null;

async function loadDatabase(): Promise<duckdb.AsyncDuckDB> {
  if (!databasePromise) {
    databasePromise = (async () => {
      const bundles = duckdb.getJsDelivrBundles();
      const bundle = await duckdb.selectBundle(bundles);
      if (!bundle.mainWorker) throw new Error('DuckDB did not provide a worker.');
      const workerUrl = URL.createObjectURL(
        new Blob([`importScripts("${bundle.mainWorker}");`], { type: 'text/javascript' }),
      );
      const worker = new Worker(workerUrl);
      const db = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), worker);
      await db.instantiate(bundle.mainModule, bundle.pthreadWorker);
      URL.revokeObjectURL(workerUrl);
      return db;
    })().catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

export async function queryCsv(csv: string, sql: string): Promise<SqlQueryResult> {
  const statement = sql.trim();
  if (!statement) throw new Error('Write a SQL statement first.');
  if (!csv.trim()) throw new Error('Paste or open a CSV first.');
  const db = await loadDatabase();
  try {
    await db.dropFile('input.csv');
  } catch {
    // The file is absent on the first query.
  }
  await db.registerFileText('input.csv', csv);
  const connection = await db.connect();
  try {
    await connection.query(
      `CREATE OR REPLACE TABLE data AS SELECT * FROM read_csv('input.csv', header = true, auto_detect = true);`,
    );
    const table = await connection.query(statement);
    const columns = table.schema.fields.map((field) => field.name);
    const total = Number(table.numRows);
    const rows: unknown[][] = [];
    const count = Math.min(total, SQL_ROW_LIMIT);
    for (let i = 0; i < count; i++) {
      const record = table.get(i) as Record<string, unknown> | null;
      rows.push(columns.map((column) => record?.[column]));
    }
    return {
      engine: 'duckdb-wasm',
      columns,
      rows: rows.map((row) => row.map((cell) => formatSqlCell(cell))),
      total,
      truncated: total > SQL_ROW_LIMIT,
    };
  } finally {
    await connection.close();
  }
}
