import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { BookmarkRow, CookieEditorRow, CookieRow, DownloadRow, HistoryRow, PasswordRow } from '../extract/types.js';

const UTF8_BOM = Buffer.from([0xef, 0xbb, 0xbf]);

export type AnyRow = Record<string, string | number | boolean>;

function escapeCsvCell(v: string | number | boolean): string {
  const s = String(v);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function writeCsv(path: string, headers: string[], rows: AnyRow[]): void {
  const lines = [headers.join(',')];
  for (const r of rows) {
    lines.push(headers.map((h) => escapeCsvCell(r[h] ?? '')).join(','));
  }
  const body = lines.join('\r\n');
  writeFileSync(path, Buffer.concat([UTF8_BOM, Buffer.from(body, 'utf8')]), { mode: 0o600 });
}

function writeJson(path: string, rows: unknown[]): void {
  writeFileSync(path, JSON.stringify(rows, null, 2), { mode: 0o600, encoding: 'utf8' });
}

const PASSWORD_HEADERS = ['browser', 'profile', 'url', 'username', 'password', 'created_at'];
const COOKIE_HEADERS = [
  'browser',
  'profile',
  'host',
  'path',
  'name',
  'value',
  'is_secure',
  'is_http_only',
  'has_expire',
  'is_persistent',
  'expire_at',
  'created_at',
];
const HISTORY_HEADERS = ['browser', 'profile', 'url', 'title', 'visit_count', 'last_visit'];
const BOOKMARK_HEADERS = ['browser', 'profile', 'id', 'name', 'type', 'url', 'folder', 'created_at'];
const DOWNLOAD_HEADERS = ['browser', 'profile', 'url', 'target_path', 'mime_type', 'total_bytes', 'start_time', 'end_time'];

export interface MergedDump {
  password: AnyRow[];
  cookie: AnyRow[];
  history: AnyRow[];
  bookmark: AnyRow[];
  download: AnyRow[];
}

export function emptyMerged(): MergedDump {
  return { password: [], cookie: [], history: [], bookmark: [], download: [] };
}

export function appendRows(
  merged: MergedDump,
  browser: string,
  profile: string,
  data: {
    password: PasswordRow[];
    cookie: CookieRow[];
    history: HistoryRow[];
    bookmark: BookmarkRow[];
    download: DownloadRow[];
  },
): void {
  for (const r of data.password) {
    merged.password.push({ browser, profile, ...r });
  }
  for (const r of data.cookie) {
    merged.cookie.push({ browser, profile, ...r });
  }
  for (const r of data.history) {
    merged.history.push({ browser, profile, ...r });
  }
  for (const r of data.bookmark) {
    merged.bookmark.push({ browser, profile, ...r });
  }
  for (const r of data.download) {
    merged.download.push({ browser, profile, ...r });
  }
}

/** Write merged results (one file per non-empty category), matching Go `output.Writer`. */
export function writeMergedDump(outDir: string, format: 'csv' | 'json' | 'cookie-editor', merged: MergedDump): void {
  mkdirSync(outDir, { recursive: true, mode: 0o750 });

  const writeTable = (name: string, headers: string[], rows: AnyRow[]) => {
    if (rows.length === 0) {
      return;
    }
    const useJson = format === 'json' || (format === 'cookie-editor' && name !== 'cookie');
    const ext = useJson ? 'json' : 'csv';
    const p = join(outDir, `${name}.${ext}`);
    if (useJson) {
      writeJson(p, rows);
    } else {
      writeCsv(p, headers, rows);
    }
  };

  if (merged.password.length > 0) {
    writeTable('password', PASSWORD_HEADERS, merged.password);
  }
  if (merged.cookie.length > 0) {
    if (format === 'cookie-editor') {
      const ce: CookieEditorRow[] = merged.cookie.map((c) => ({
        domain: String(c.host ?? ''),
        expirationDate: new Date(String(c.expire_at ?? 0)).getTime() / 1000,
        httpOnly: Boolean(c.is_http_only),
        name: String(c.name ?? ''),
        path: String(c.path ?? ''),
        secure: Boolean(c.is_secure),
        value: String(c.value ?? ''),
      }));
      writeJson(join(outDir, 'cookie.json'), ce);
    } else if (format === 'csv') {
      writeCsv(join(outDir, 'cookie.csv'), COOKIE_HEADERS, merged.cookie);
    } else {
      writeJson(join(outDir, 'cookie.json'), merged.cookie);
    }
  }
  if (merged.history.length > 0) {
    writeTable('history', HISTORY_HEADERS, merged.history);
  }
  if (merged.bookmark.length > 0) {
    writeTable('bookmark', BOOKMARK_HEADERS, merged.bookmark);
  }
  if (merged.download.length > 0) {
    writeTable('download', DOWNLOAD_HEADERS, merged.download);
  }
}
