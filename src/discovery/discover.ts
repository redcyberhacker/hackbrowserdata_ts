import { existsSync } from 'node:fs';
import { discoverChromiumProfiles, profileNameFromDir } from './chromium.js';
import { platformBrowserConfigs } from './configs.js';
import { discoverFirefoxProfiles, firefoxProfileName } from './firefox.js';
import { resolveGlobs } from './resolve-globs.js';
import type { BrowserConfig, DiscoveredProfile } from './types.js';

/**
 * Discover installed browser profiles (metadata only — no decryption).
 * @param browserFilter `all` or a single browser key (e.g. `chrome`).
 */
export function discoverProfiles(browserFilter: string): DiscoveredProfile[] {
  const wantAll = browserFilter === '' || browserFilter.toLowerCase() === 'all';
  const filterKey = browserFilter.toLowerCase();

  const configs: BrowserConfig[] = resolveGlobs(platformBrowserConfigs());
  const results: DiscoveredProfile[] = [];

  for (const cfg of configs) {
    if (!wantAll && cfg.key !== filterKey) {
      continue;
    }
    if (cfg.userDataDir.includes('*')) {
      continue;
    }
    if (!existsSync(cfg.userDataDir)) {
      continue;
    }

    if (cfg.kind === 'firefox') {
        for (const dir of discoverFirefoxProfiles(cfg.userDataDir)) {
          results.push({
            browserKey: cfg.key,
            browserName: cfg.displayName,
            profileName: firefoxProfileName(dir),
            profileDir: dir,
            engine: 'firefox',
          });
        }
      } else {
        for (const dir of discoverChromiumProfiles(cfg.userDataDir, cfg.kind)) {
          results.push({
            browserKey: cfg.key,
            browserName: cfg.displayName,
            profileName: profileNameFromDir(dir),
            profileDir: dir,
            engine: 'chromium',
            chromiumKind: cfg.kind,
          });
        }
      }
  }

  return results;
}
