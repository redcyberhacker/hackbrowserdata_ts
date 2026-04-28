import { existsSync, readdirSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';

/** Mirrors `browser/firefox/source.go` relative paths. */
const FIREFOX_MARKERS: { rel: string; isDir: boolean }[] = [
  { rel: 'logins.json', isDir: false },
  { rel: 'cookies.sqlite', isDir: false },
  { rel: 'places.sqlite', isDir: false },
  { rel: 'extensions.json', isDir: false },
  { rel: 'webappsstore.sqlite', isDir: false },
];

function hasAnyFirefoxSource(dir: string): boolean {
  for (const { rel, isDir } of FIREFOX_MARKERS) {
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

/** Lists Firefox profile dirs under the profiles root (see `firefox.go` `discoverProfiles`). */
export function discoverFirefoxProfiles(userDataDir: string): string[] {
  let entries: import('node:fs').Dirent[];
  try {
    entries = readdirSync(userDataDir, { withFileTypes: true }) as import('node:fs').Dirent[];
  } catch {
    return [];
  }

  const profiles: string[] = [];
  for (const e of entries) {
    if (!e.isDirectory()) {
      continue;
    }
    const dir = join(userDataDir, e.name);
    if (hasAnyFirefoxSource(dir)) {
      profiles.push(dir);
    }
  }
  return profiles;
}

export function firefoxProfileName(profileDir: string): string {
  return basename(profileDir);
}
