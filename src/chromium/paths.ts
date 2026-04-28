import { existsSync } from 'node:fs';
import { join, normalize } from 'node:path';
import type { BrowserKind } from '../discovery/types.js';

export function locateLocalState(profileDir: string): string | null {
  const candidates = [join(profileDir, '..', 'Local State'), join(profileDir, 'Local State')];
  for (const p of candidates) {
    const n = normalize(p);
    if (existsSync(n)) {
      return n;
    }
  }
  return null;
}

export function resolveLoginDb(profileDir: string, kind: BrowserKind): string | null {
  const file = kind === 'chromium-yandex' ? 'Ya Passman Data' : 'Login Data';
  const p = normalize(join(profileDir, file));
  return existsSync(p) ? p : null;
}

export function resolveCookieDb(profileDir: string): string | null {
  for (const rel of ['Network/Cookies', 'Cookies'] as const) {
    const p = normalize(join(profileDir, rel));
    if (existsSync(p)) {
      return p;
    }
  }
  return null;
}

export function resolveHistoryDb(profileDir: string): string | null {
  const p = normalize(join(profileDir, 'History'));
  return existsSync(p) ? p : null;
}

export function resolveBookmarksFile(profileDir: string): string | null {
  const p = normalize(join(profileDir, 'Bookmarks'));
  return existsSync(p) ? p : null;
}
