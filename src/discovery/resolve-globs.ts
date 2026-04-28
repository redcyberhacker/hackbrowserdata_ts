import fg from 'fast-glob';
import type { BrowserConfig } from './types.js';

/**
 * Mirrors `browser/browser.go` `resolveGlobs`: expand `*` in `userDataDir`.
 * If the pattern matches nothing, the original config is kept (Go behavior).
 */
export function resolveGlobs(configs: BrowserConfig[]): BrowserConfig[] {
  const out: BrowserConfig[] = [];
  for (const cfg of configs) {
    if (!cfg.userDataDir.includes('*')) {
      out.push(cfg);
      continue;
    }
    const matches = fg.sync(cfg.userDataDir.replaceAll('\\', '/'), {
      onlyDirectories: true,
      absolute: true,
      suppressErrors: true,
    });
    if (matches.length === 0) {
      out.push(cfg);
      continue;
    }
    for (const dir of matches) {
      out.push({ ...cfg, userDataDir: dir });
    }
  }
  return out;
}
