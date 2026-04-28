import { mkdirSync } from 'node:fs';
import { locateLocalState, resolveBookmarksFile, resolveCookieDb, resolveHistoryDb, resolveLoginDb } from '../chromium/paths.js';
import {
  loadChromiumMasterKeysDarwin,
  loadChromiumMasterKeysLinux,
  loadChromiumMasterKeysWindows,
} from '../crypto/master-key.js';
import type { MasterKeys } from '../crypto/master-key.js';
import { discoverForDump } from '../discovery/for-dump.js';
import { extractChromiumBookmarks } from '../extract/bookmark.js';
import { extractChromiumCookies } from '../extract/cookie.js';
import { extractChromiumDownloads } from '../extract/download.js';
import { extractChromiumHistory } from '../extract/history.js';
import { extractChromiumPasswords } from '../extract/password.js';
import { appendRows, emptyMerged, writeMergedDump } from '../output/write-results.js';

const ALL_CATEGORIES = [
  'password',
  'cookie',
  'bookmark',
  'history',
  'download',
  'creditcard',
  'extension',
  'localstorage',
  'sessionstorage',
] as const;

export function parseCategories(s: string): string[] {
  const t = s.trim().toLowerCase();
  if (t === 'all') {
    return [...ALL_CATEGORIES];
  }
  const valid = new Set<string>(ALL_CATEGORIES);
  const out: string[] = [];
  for (const part of s.split(',')) {
    const name = part.trim().toLowerCase();
    if (!name) {
      continue;
    }
    if (!valid.has(name)) {
      throw new Error(`unknown category: "${name}", available: all|${ALL_CATEGORIES.join(',')}`);
    }
    out.push(name);
  }
  if (out.length === 0) {
    throw new Error('no categories specified');
  }
  return out;
}

const TS_SUPPORTED = new Set(['password', 'cookie', 'bookmark', 'history', 'download']);

async function loadKeys(localStatePath: string | null): Promise<MasterKeys> {
  if (process.platform === 'win32') {
    if (!localStatePath) {
      return { v10: null, v11: null, v20: null };
    }
    try {
      return await loadChromiumMasterKeysWindows(localStatePath);
    } catch {
      return { v10: null, v11: null, v20: null };
    }
  }
  if (process.platform === 'linux') {
    return loadChromiumMasterKeysLinux();
  }
  return loadChromiumMasterKeysDarwin();
}

export interface DumpOptions {
  browser: string;
  category: string;
  format: 'csv' | 'json' | 'cookie-editor';
  dir: string;
  profilePath?: string;
  verbose: boolean;
}

export async function runDump(opts: DumpOptions): Promise<void> {
  const categories = parseCategories(opts.category);
  const unsupported = categories.filter((c) => !TS_SUPPORTED.has(c));
  if (unsupported.length > 0) {
    console.warn(
      `hack-browser-data-ts: categories not implemented yet (use the Go tool for full parity): ${unsupported.join(', ')}`,
    );
  }
  const want = new Set(categories.filter((c) => TS_SUPPORTED.has(c)));
  if (want.size === 0) {
    console.error('No extractable categories selected after filtering.');
    process.exitCode = 1;
    return;
  }

  const profiles = discoverForDump(opts.browser, opts.profilePath);
  if (profiles.length === 0) {
    console.warn('no browsers found');
    return;
  }

  const merged = emptyMerged();

  for (const p of profiles) {
    if (p.engine === 'firefox') {
      console.warn(`Skipping Firefox profile ${p.browserName}/${p.profileName} — NSS/logins decryption not ported to TS.`);
      continue;
    }

    const kind = p.chromiumKind ?? 'chromium';
    const localState = locateLocalState(p.profileDir);
    const keys = await loadKeys(localState);

    if ((want.has('password') || want.has('cookie')) && process.platform === 'darwin' && !keys.v10) {
      console.warn(
        `${p.browserName}/${p.profileName}: macOS keychain master key is not available in TS; password/cookie rows may be empty.`,
      );
    }

    if (opts.verbose && localState) {
      console.error(`[verbose] Local State: ${localState}`);
    }

    const loginPath = want.has('password') ? resolveLoginDb(p.profileDir, kind) : null;
    const cookiePath = want.has('cookie') ? resolveCookieDb(p.profileDir) : null;
    const historyPath =
      want.has('history') || want.has('download') ? resolveHistoryDb(p.profileDir) : null;
    const bmPath = want.has('bookmark') ? resolveBookmarksFile(p.profileDir) : null;

    let passwords: Awaited<ReturnType<typeof extractChromiumPasswords>> = [];
    let cookies: Awaited<ReturnType<typeof extractChromiumCookies>> = [];
    let histories: Awaited<ReturnType<typeof extractChromiumHistory>> = [];
    let downloads: Awaited<ReturnType<typeof extractChromiumDownloads>> = [];
    let bookmarks: ReturnType<typeof extractChromiumBookmarks> = [];

    try {
      if (want.has('password') && loginPath) {
        passwords = await extractChromiumPasswords(loginPath, keys, kind);
      }
    } catch (e) {
      console.warn(`${p.browserName}/${p.profileName} password: ${e}`);
    }
    try {
      if (want.has('cookie') && cookiePath) {
        cookies = await extractChromiumCookies(cookiePath, keys);
      }
    } catch (e) {
      console.warn(`${p.browserName}/${p.profileName} cookie: ${e}`);
    }
    try {
      if (want.has('history') && historyPath) {
        histories = await extractChromiumHistory(historyPath);
      }
    } catch (e) {
      console.warn(`${p.browserName}/${p.profileName} history: ${e}`);
    }
    try {
      if (want.has('download') && historyPath) {
        downloads = await extractChromiumDownloads(historyPath);
      }
    } catch (e) {
      console.warn(`${p.browserName}/${p.profileName} download: ${e}`);
    }
    try {
      if (want.has('bookmark') && bmPath) {
        bookmarks = extractChromiumBookmarks(bmPath);
      }
    } catch (e) {
      console.warn(`${p.browserName}/${p.profileName} bookmark: ${e}`);
    }

    appendRows(merged, p.browserName, p.profileName, {
      password: passwords,
      cookie: cookies,
      history: histories,
      bookmark: bookmarks,
      download: downloads,
    });
  }

  mkdirSync(opts.dir, { recursive: true, mode: 0o750 });
  writeMergedDump(opts.dir, opts.format, merged);

  const counts: string[] = [];
  if (merged.password.length) {
    counts.push(`password.${opts.format === 'csv' ? 'csv' : 'json'} ${merged.password.length} entries`);
  }
  if (merged.cookie.length) {
    const ext = opts.format === 'cookie-editor' ? 'json' : opts.format === 'csv' ? 'csv' : 'json';
    counts.push(`cookie.${ext} ${merged.cookie.length} entries`);
  }
  if (merged.history.length) {
    counts.push(`history.${opts.format === 'csv' ? 'csv' : 'json'} ${merged.history.length} entries`);
  }
  if (merged.bookmark.length) {
    counts.push(`bookmark.${opts.format === 'csv' ? 'csv' : 'json'} ${merged.bookmark.length} entries`);
  }
  if (merged.download.length) {
    counts.push(`download.${opts.format === 'csv' ? 'csv' : 'json'} ${merged.download.length} entries`);
  }

  console.error('');
  console.error(`Exported to ${opts.dir}/`);
  for (const c of counts) {
    console.error(`  ${c}`);
  }
}
