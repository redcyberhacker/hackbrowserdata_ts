#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Command } from 'commander';
import { runDump } from './commands/dump.js';
import { runList } from './commands/list.js';
import { platformBrowserConfigs } from './discovery/configs.js';

function readPackageVersion(): string {
  try {
    const here = dirname(fileURLToPath(import.meta.url));
    const pkgPath = join(here, '..', 'package.json');
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as { version?: string };
    return pkg.version ?? '0.0.0';
  } catch {
    return '0.0.0';
  }
}

function browserNamesHelp(): string {
  return [...new Set(platformBrowserConfigs().map((c) => c.key))].sort().join('|');
}

function categoryNamesHelp(): string {
  return 'all|password,cookie,bookmark,history,download,creditcard,extension,localstorage,sessionstorage';
}

/** Match Go: `hack-browser-data -b chrome` runs dump — insert `dump` before argv when no subcommand. */
function ensureDumpSubcommand(argv: string[]): void {
  const rest = argv.slice(2);
  if (rest.length === 0) {
    argv.splice(2, 0, 'dump');
    return;
  }
  const first = rest[0];
  if (first === 'list' || first === 'version' || first === 'dump' || first === 'help') {
    return;
  }
  if (first === '--help' || first === '-h' || first === '-V' || first === '--version') {
    return;
  }
  if (first.startsWith('-')) {
    argv.splice(2, 0, 'dump');
  }
}

function addDumpOptions(cmd: Command): void {
  cmd
    .option('-b, --browser <name>', `target browser: all|${browserNamesHelp()}`, 'all')
    .option('-c, --category <names>', `categories: ${categoryNamesHelp()}`, 'all')
    .option('-f, --format <fmt>', 'output format: csv|json|cookie-editor', 'csv')
    .option('-d, --dir <path>', 'output directory', 'results')
    .option('-p, --profile-path <path>', 'custom Chromium/Firefox profile directory')
    .option('--keychain-pw <password>', '(ignored in TS; use Go build for macOS keychain)');
}

const program = new Command();
program
  .name('hack-browser-data-ts')
  .description(
    'Chromium-focused port: dump password/cookie/history/bookmark/download (Windows DPAPI + Linux peanuts; no Firefox/Safari/ABE-v20/LevelDB).',
  )
  .version(readPackageVersion());

const dumpCmd = program.command('dump').description('Extract and decrypt browser data (default when args start with flags)');
addDumpOptions(dumpCmd);
dumpCmd
  .option('-v, --verbose', 'enable debug logging', false)
  .action(
    async (options: {
      browser: string;
      category: string;
      format: string;
      dir: string;
      profilePath?: string;
      verbose: boolean;
    }) => {
      const fmt = options.format.toLowerCase();
      if (fmt !== 'csv' && fmt !== 'json' && fmt !== 'cookie-editor') {
        console.error(`Invalid format: ${options.format}`);
        process.exitCode = 1;
        return;
      }
      await runDump({
        browser: options.browser,
        category: options.category,
        format: fmt as 'csv' | 'json' | 'cookie-editor',
        dir: options.dir,
        profilePath: options.profilePath,
        verbose: options.verbose,
      });
    },
  );

program
  .command('list')
  .description('List detected browsers and profiles (same as Go: always lists all browsers)')
  .option('-v, --verbose', 'extra stderr notes', false)
  .option('--detail', 'show per-category entry counts (not implemented in TS)', false)
  .action((opts: { verbose: boolean; detail: boolean }) => {
    runList(opts.verbose, opts.detail);
  });

program.command('version').description('Print version').action(() => {
  console.log(readPackageVersion());
});

ensureDumpSubcommand(process.argv);

void program.parseAsync(process.argv).catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
