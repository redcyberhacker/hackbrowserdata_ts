import { discoverProfiles } from '../discovery/discover.js';

/** Mirrors Go `list` (always all browsers). */
export function runList(verbose: boolean, detail: boolean): void {
  const rows = discoverProfiles('all');
  if (rows.length === 0) {
    console.log('No browsers found.');
    return;
  }
  if (detail) {
    console.warn('list --detail is not implemented in hack-browser-data-ts (requires SQLite counts per profile).');
  }
  if (verbose) {
    console.error('(verbose) discovery only; no decryption performed.');
  }
  console.log(['Browser', 'Profile', 'Path'].join('\t'));
  for (const r of rows) {
    console.log([r.browserName, r.profileName, r.profileDir].join('\t'));
  }
}
