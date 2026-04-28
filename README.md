# hack-browser-data-ts

TypeScript port of [HackBrowserData](https://github.com/moonD4rk/HackBrowserData): list Chromium-based browser profiles and dump passwords, cookies, history, bookmarks, and downloads to CSV, JSON, or Cookie-Editor JSON.

## Requirements

- **Node.js** 18 or newer

## Install

```bash
npm install
npm run build
```

Run without installing globally:

```bash
npm run dev -- --help
node dist/cli.js --help
```

Link as a global CLI (optional):

```bash
npm link
hack-browser-data-ts --help
```

## Commands

| Command | Description |
|--------|-------------|
| `dump` | Extract and decrypt supported data (this is the default if the first argument is a flag, matching the Go tool). |
| `list` | Print detected browsers and profile paths (tab-separated). |
| `version` | Print package version. |

## Dump options

| Option | Description |
|--------|-------------|
| `-b, --browser <name>` | Target browser: `all` or a specific key (see `list`). Default: `all`. |
| `-c, --category <names>` | Comma-separated categories or `all`. Default: `all`. |
| `-f, --format <fmt>` | `csv`, `json`, or `cookie-editor`. Default: `csv`. |
| `-d, --dir <path>` | Output directory. Default: `results`. |
| `-p, --profile-path <path>` | Custom Chromium profile directory. |
| `-v, --verbose` | Extra logging to stderr. |

### Examples

```bash
# List profiles
npm run dev -- list

# Dump everything for Chrome to ./results as CSV
npm run dev -- dump -b chrome -c all -f csv -d results

# Only cookies and passwords for Edge, JSON
npm run dev -- -b edge -c cookie,password -f json -d ./out

# Custom profile
npm run dev -- dump -p "C:\path\to\profile" -c history -f csv
```

## Supported data (this port)

These categories are implemented for **Chromium-based** profiles:

- `password` — Login Data (decryption: Windows DPAPI, Linux “peanuts”; macOS keychain integration is limited in TS)
- `cookie` — Network/Cookies
- `bookmark` — Bookmarks
- `history` — History
- `download` — Downloads (from history DB)

Other category names (`creditcard`, `extension`, `localstorage`, `sessionstorage`) are accepted for CLI compatibility but are **not** implemented here; use the original Go tool for full parity.

## Platform notes

- **Windows**: Chromium master keys via DPAPI (`Local State`).
- **Linux**: Chromium v10/v11 style key handling as implemented in this repo.
- **macOS**: Password/cookie decryption may be incomplete without keychain support comparable to the Go build.
- **Firefox**: Profiles may appear in `list`, but dump **skips** Firefox (NSS / logins not ported).

## Output

Merged files are written under the chosen output directory (for example `password.csv`, `cookie.csv`, `history.json`, etc., depending on `-f`).

## Acknowledgments

Thanks to [moonD4rk](https://github.com/moonD4rk) for [HackBrowserData](https://github.com/moonD4rk/HackBrowserData)—the original Go tool and reference this TypeScript port is based on.

## License

MIT

## Disclaimer

Use only on machines and accounts you own or are explicitly authorized to test. Browser credential extraction is sensitive; comply with applicable laws and policies.
