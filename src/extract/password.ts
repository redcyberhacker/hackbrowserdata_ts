import { chromiumTimeToDate, dateToIso } from '../time/chromium.js';
import type { MasterKeys } from '../crypto/master-key.js';
import { decryptValue } from '../crypto/decrypt-value.js';
import { openSqliteCopy } from '../sqlite/open.js';
import type { PasswordRow } from './types.js';
import type { BrowserKind } from '../discovery/types.js';

const LOGIN_QUERY = `SELECT origin_url, username_value, password_value, date_created FROM logins`;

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

export async function extractChromiumPasswords(
  loginDbPath: string,
  keys: MasterKeys,
  kind: BrowserKind,
): Promise<PasswordRow[]> {
  if (kind === 'chromium-yandex') {
    console.warn('Yandex Ya Passman decryption is not implemented in hack-browser-data-ts; skipping passwords.');
    return [];
  }

  const db = await openSqliteCopy(loginDbPath);
  try {
    const stmt = db.prepare(LOGIN_QUERY);
    stmt.bind();
    const rows: PasswordRow[] = [];
    while (stmt.step()) {
      const r = stmt.getAsObject() as {
        origin_url: string;
        username_value: string;
        password_value: Uint8Array;
        date_created: number | bigint;
      };
      const pwdBuf = await decryptValue(keys, asBytes(r.password_value));
      const created = typeof r.date_created === 'bigint' ? r.date_created : BigInt(r.date_created);
      rows.push({
        url: r.origin_url ?? '',
        username: r.username_value ?? '',
        password: pwdBuf.toString('utf8'),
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
