import { existsSync, readdirSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';

const PROFILE_MARKERS = ['Preferences', 'Preferences_02'] as const;

const SKIPPED_DIRS = new Set(['System Profile', 'Guest Profile', 'Snapshot']);

/** Standard Chromium-relative sources (password / cookie / … detection). */
const CHROMIUM_SOURCE_RELS: { rel: string; isDir: boolean }[] = [
  { rel: 'Login Data', isDir: false },
  { rel: 'Network/Cookies', isDir: false },
  { rel: 'Cookies', isDir: false },
  { rel: 'History', isDir: false },
  { rel: 'Bookmarks', isDir: false },
  { rel: 'Web Data', isDir: false },
  { rel: 'Secure Preferences', isDir: false },
  { rel: 'Local Storage/leveldb', isDir: true },
  { rel: 'Session Storage', isDir: true },
];

const YANDEX_EXTRA: { rel: string; isDir: boolean }[] = [
  { rel: 'Ya Passman Data', isDir: false },
  { rel: 'Ya Credit Cards', isDir: false },
];

function isProfileDir(dir: string): boolean {
  for (const name of PROFILE_MARKERS) {
    if (existsSync(join(dir, name))) {
      return true;
    }
  }
  return false;
}

function hasAnySource(dir: string, useYandex: boolean): boolean {
  const rels = useYandex ? [...CHROMIUM_SOURCE_RELS, ...YANDEX_EXTRA] : CHROMIUM_SOURCE_RELS;
  for (const { rel, isDir } of rels) {
    const abs = join(dir, rel);
    try {
      const st = statSync(abs);
      if (st.isDirectory() === isDir) {
        return true;
      }
    } catch {
      /* missing */
    }
  }
  return false;
}

/**
 * Lists Chromium profile directories under `userDataDir`, matching
 * `browser/chromium/chromium.go` `discoverProfiles`.
 */
export function discoverChromiumProfiles(userDataDir: string, kind: 'chromium' | 'chromium-yandex' | 'chromium-opera'): string[] {
  const useYandex = kind === 'chromium-yandex';
  let entries: import('node:fs').Dirent[];
  try {
    entries = readdirSync(userDataDir, { withFileTypes: true }) as import('node:fs').Dirent[];
  } catch {
    return [];
  }

  const profiles: string[] = [];
  for (const e of entries) {
    if (!e.isDirectory() || SKIPPED_DIRS.has(e.name)) {
      continue;
    }
    const dir = join(userDataDir, e.name);
    if (isProfileDir(dir)) {
      profiles.push(dir);
    }
  }

  if (profiles.length === 0 && hasAnySource(userDataDir, useYandex)) {
    return [userDataDir];
  }
  return profiles;
}

export function profileNameFromDir(profileDir: string): string {
  return basename(profileDir);
}
