import { existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { discoverChromiumProfiles, profileNameFromDir } from './chromium.js';
import { platformBrowserConfigs } from './configs.js';
import { firefoxProfileName } from './firefox.js';
import { resolveGlobs } from './resolve-globs.js';
import { discoverProfiles } from './discover.js';
import type { BrowserConfig, DiscoveredProfile } from './types.js';

function findConfig(browserKey: string): BrowserConfig | undefined {
  const k = browserKey.toLowerCase();
  return resolveGlobs(platformBrowserConfigs()).find((c) => c.key === k && !c.userDataDir.includes('*'));
}

/**
 * Discovery for `dump`: optional `-p` profile path (Chromium: path to one profile dir, e.g. `...\User Data\Default`).
 */
export function discoverForDump(browserName: string, profilePath?: string): DiscoveredProfile[] {
  const wantAll = browserName === '' || browserName.toLowerCase() === 'all';
  const key = browserName.toLowerCase();

  if (profilePath && profilePath.length > 0) {
    if (wantAll) {
      throw new Error('Custom --profile-path requires a specific browser (-b), not "all".');
    }
    const cfg = findConfig(key);
    if (!cfg) {
      return [];
    }
    if (!existsSync(profilePath)) {
      return [];
    }
    if (cfg.kind === 'firefox') {
      const name = firefoxProfileName(profilePath);
      return [
        {
          browserKey: cfg.key,
          browserName: cfg.displayName,
          profileName: name,
          profileDir: profilePath,
          engine: 'firefox',
        },
      ];
    }
    const dirs = discoverChromiumProfiles(profilePath, cfg.kind);
    return dirs.map((dir) => ({
      browserKey: cfg.key,
      browserName: cfg.displayName,
      profileName: profileNameFromDir(dir),
      profileDir: dir,
      engine: 'chromium' as const,
      chromiumKind: cfg.kind,
    }));
  }

  const filter = wantAll ? 'all' : key;
  return discoverProfiles(filter);
}
