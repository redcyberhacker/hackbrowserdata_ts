import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import initSqlJs from 'sql.js';

let factory: Promise<initSqlJs.SqlJsStatic> | null = null;

async function getFactory(): Promise<initSqlJs.SqlJsStatic> {
  if (!factory) {
    factory = initSqlJs({
      locateFile: (file) => join(process.cwd(), 'node_modules', 'sql.js', 'dist', file),
    });
  }
  return factory;
}

async function copyWithRetry(sourcePath: string, destPath: string, retries = 10): Promise<void> {
  let lastErr: unknown;
  for (let i = 0; i < retries; i++) {
    try {
      copyFileSync(sourcePath, destPath);
      return;
    } catch (e) {
      lastErr = e;
      const code = (e as NodeJS.ErrnoException)?.code;
      if (code !== 'EBUSY' && code !== 'EPERM') {
        throw e;
      }
      await delay(50 + i * 35);
    }
  }
  throw lastErr;
}

/**
 * Open a SQLite DB from a path, copying to a temp file first (mirrors Go `session.Acquire` for locked files).
 */
export async function openSqliteCopy(sourcePath: string): Promise<initSqlJs.Database> {
  const dir = mkdtempSync(join(tmpdir(), 'hbd-'));
  const tmpFile = join(dir, 's.db');
  try {
    await copyWithRetry(sourcePath, tmpFile);
    const filebuffer = readFileSync(tmpFile);
    const SQL = await getFactory();
    return new SQL.Database(filebuffer);
  } finally {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      /* ignore */
    }
  }
}
