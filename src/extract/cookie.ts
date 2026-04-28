import { createHash } from 'node:crypto';
import { chromiumTimeToDate, dateToIso } from '../time/chromium.js';
import type { MasterKeys } from '../crypto/master-key.js';
import { decryptValue } from '../crypto/decrypt-value.js';
import { openSqliteCopy } from '../sqlite/open.js';
import type { CookieRow, CookieEditorRow } from './types.js';

function asBytes(v: unknown): Buffer {
  if (Buffer.isBuffer(v)) {
    return v;
  }
  if (v instanceof Uint8Array) {
    return Buffer.from(v);
  }
  if (Array.isArray(v)) {
    return Buffer.from(v as number[]);
  }
  return Buffer.alloc(0);
}

const COOKIE_QUERY = `SELECT name, encrypted_value, host_key, path,
  creation_utc, expires_utc, is_secure, is_httponly,
  has_expires, is_persistent FROM cookies`;

function stripCookieHash(value: Buffer, hostKey: string): Buffer {
  if (value.length < 32) {
    return value;
  }
  const hash = createHash('sha256').update(hostKey, 'utf8').digest();
  if (value.subarray(0, 32).equals(hash)) {
    return value.subarray(32);
  }
  return value;
}

export async function extractChromiumCookies(cookieDbPath: string, keys: MasterKeys): Promise<CookieRow[]> {
  const db = await openSqliteCopy(cookieDbPath);
  try {
    const stmt = db.prepare(COOKIE_QUERY);
    stmt.bind();
    const rows: CookieRow[] = [];
    while (stmt.step()) {
      const r = stmt.getAsObject() as {
        name: string;
        encrypted_value: Uint8Array;
        host_key: string;
        path: string;
        creation_utc: number | bigint;
        expires_utc: number | bigint;
        is_secure: number;
        is_httponly: number;
        has_expires: number;
        is_persistent: number;
      };
      let plain = await decryptValue(keys, asBytes(r.encrypted_value));
      plain = stripCookieHash(plain, r.host_key ?? '');
      const created = typeof r.creation_utc === 'bigint' ? r.creation_utc : BigInt(r.creation_utc);
      const expires = typeof r.expires_utc === 'bigint' ? r.expires_utc : BigInt(r.expires_utc);
      rows.push({
        name: r.name ?? '',
        host: r.host_key ?? '',
        path: r.path ?? '',
        value: plain.toString('utf8'),
        is_secure: (r.is_secure ?? 0) !== 0,
        is_http_only: (r.is_httponly ?? 0) !== 0,
        has_expire: (r.has_expires ?? 0) !== 0,
        is_persistent: (r.is_persistent ?? 0) !== 0,
        expire_at: dateToIso(chromiumTimeToDate(expires)),
        created_at: dateToIso(chromiumTimeToDate(created)),
      });
    }
    stmt.free();
    rows.sort((a, b) => (a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0));
    return rows;
  } finally {
    db.close();
  }
}

export function cookiesToCookieEditor(rows: CookieRow[]): CookieEditorRow[] {
  return rows.map((c) => {
    const exp = new Date(c.expire_at).getTime() / 1000;
    return {
      domain: c.host,
      expirationDate: Number.isFinite(exp) ? exp : 0,
      httpOnly: c.is_http_only,
      name: c.name,
      path: c.path,
      secure: c.is_secure,
      value: c.value,
    };
  });
}
