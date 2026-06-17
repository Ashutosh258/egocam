import { open, type DB } from '@op-engineering/op-sqlite';
import { runMigrations } from './migrations/runner';

// op-sqlite returns query results with `rows` as a plain array. The data layer
// in this app was written against the quick-sqlite result shape
// (`result.rows.item(i)`, `result.rows.length`, `result.rowsAffected`).
// This adapter normalises op-sqlite's result into that shape so the rest of the
// data layer stays driver-agnostic and unchanged.
export interface SqlResult {
  rowsAffected: number;
  insertId?: number;
  rows?: {
    length: number;
    item: (index: number) => Record<string, unknown> | undefined;
  };
}

export interface DbConnection {
  execute: (sql: string, params?: unknown[]) => SqlResult;
}

let raw: DB | null = null;
let connection: DbConnection | null = null;

function wrap(db: DB): DbConnection {
  return {
    execute(sql: string, params: unknown[] = []): SqlResult {
      // executeSync preserves the synchronous semantics the data layer relies
      // on (quick-sqlite was synchronous too). These are small, indexed queries
      // so running them inline is acceptable; heavy work never hits this path.
      const res = db.executeSync(sql, params as never[]) as {
        rowsAffected?: number;
        insertId?: number;
        rows?: Array<Record<string, unknown>>;
      };
      const arr = res?.rows ?? [];
      return {
        rowsAffected: res?.rowsAffected ?? 0,
        insertId: res?.insertId,
        rows: {
          length: arr.length,
          item: (i: number) => arr[i],
        },
      };
    },
  };
}

export function getDb(): DbConnection {
  if (!connection) {
    throw new Error('DB not initialised — call initDb() first');
  }
  return connection;
}

export async function initDb(): Promise<void> {
  if (connection) return;

  raw = open({ name: 'egocam.db' });
  connection = wrap(raw);

  // WAL mode gives us concurrent reads + crash-safe writes without the
  // performance cost of full sync. Essential for the upload queue reading
  // while the camera module writes.
  connection.execute('PRAGMA journal_mode = WAL;');
  connection.execute('PRAGMA foreign_keys = ON;');

  await runMigrations(connection);
}

export function closeDb(): void {
  raw?.close();
  raw = null;
  connection = null;
}
