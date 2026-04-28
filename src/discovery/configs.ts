import { homedir } from 'node:os';
import { join } from 'node:path';
import type { BrowserConfig } from './types.js';

function h(...parts: string[]): string {
  return join(homedir(), ...parts);
}

/** Mirrors `browser/browser_windows.go` `platformBrowsers()`. */
export function windowsConfigs(): BrowserConfig[] {
  return [
    { key: 'chrome', displayName: 'Chrome', kind: 'chromium', userDataDir: h('AppData', 'Local', 'Google', 'Chrome', 'User Data') },
    { key: 'edge', displayName: 'Microsoft Edge', kind: 'chromium', userDataDir: h('AppData', 'Local', 'Microsoft', 'Edge', 'User Data') },
    { key: 'chromium', displayName: 'Chromium', kind: 'chromium', userDataDir: h('AppData', 'Local', 'Chromium', 'User Data') },
    { key: 'chrome-beta', displayName: 'Chrome Beta', kind: 'chromium', userDataDir: h('AppData', 'Local', 'Google', 'Chrome Beta', 'User Data') },
    { key: 'opera', displayName: 'Opera', kind: 'chromium-opera', userDataDir: h('AppData', 'Roaming', 'Opera Software', 'Opera Stable') },
    { key: 'opera-gx', displayName: 'OperaGX', kind: 'chromium-opera', userDataDir: h('AppData', 'Roaming', 'Opera Software', 'Opera GX Stable') },
    { key: 'vivaldi', displayName: 'Vivaldi', kind: 'chromium', userDataDir: h('AppData', 'Local', 'Vivaldi', 'User Data') },
    { key: 'coccoc', displayName: 'CocCoc', kind: 'chromium', userDataDir: h('AppData', 'Local', 'CocCoc', 'Browser', 'User Data') },
    { key: 'brave', displayName: 'Brave', kind: 'chromium', userDataDir: h('AppData', 'Local', 'BraveSoftware', 'Brave-Browser', 'User Data') },
    { key: 'yandex', displayName: 'Yandex', kind: 'chromium-yandex', userDataDir: h('AppData', 'Local', 'Yandex', 'YandexBrowser', 'User Data') },
    { key: '360x', displayName: '360 Speed X', kind: 'chromium', userDataDir: h('AppData', 'Local', '360ChromeX', 'Chrome', 'User Data') },
    { key: '360', displayName: '360 Speed', kind: 'chromium', userDataDir: h('AppData', 'Local', '360chrome', 'Chrome', 'User Data') },
    { key: 'qq', displayName: 'QQ', kind: 'chromium', userDataDir: h('AppData', 'Local', 'Tencent', 'QQBrowser', 'User Data') },
    { key: 'dc', displayName: 'DC', kind: 'chromium', userDataDir: h('AppData', 'Local', 'DCBrowser', 'User Data') },
    { key: 'sogou', displayName: 'Sogou', kind: 'chromium', userDataDir: h('AppData', 'Local', 'Sogou', 'SogouExplorer', 'User Data') },
    {
      key: 'arc',
      displayName: 'Arc',
      kind: 'chromium',
      userDataDir: h('AppData', 'Local', 'Packages', 'TheBrowserCompany.Arc_*', 'LocalCache', 'Local', 'Arc', 'User Data'),
    },
    {
      key: 'duckduckgo',
      displayName: 'DuckDuckGo',
      kind: 'chromium',
      userDataDir: h('AppData', 'Local', 'Packages', 'DuckDuckGo.DesktopBrowser_*', 'LocalState', 'EBWebView'),
    },
    { key: 'firefox', displayName: 'Firefox', kind: 'firefox', userDataDir: h('AppData', 'Roaming', 'Mozilla', 'Firefox', 'Profiles') },
  ];
}

/** Mirrors `browser/browser_linux.go` `platformBrowsers()`. */
export function linuxConfigs(): BrowserConfig[] {
  return [
    { key: 'chrome', displayName: 'Chrome', kind: 'chromium', userDataDir: h('.config', 'google-chrome') },
    { key: 'edge', displayName: 'Microsoft Edge', kind: 'chromium', userDataDir: h('.config', 'microsoft-edge') },
    { key: 'chromium', displayName: 'Chromium', kind: 'chromium', userDataDir: h('.config', 'chromium') },
    { key: 'chrome-beta', displayName: 'Chrome Beta', kind: 'chromium', userDataDir: h('.config', 'google-chrome-beta') },
    { key: 'opera', displayName: 'Opera', kind: 'chromium-opera', userDataDir: h('.config', 'opera') },
    { key: 'vivaldi', displayName: 'Vivaldi', kind: 'chromium', userDataDir: h('.config', 'vivaldi') },
    { key: 'brave', displayName: 'Brave', kind: 'chromium', userDataDir: h('.config', 'BraveSoftware', 'Brave-Browser') },
    { key: 'firefox', displayName: 'Firefox', kind: 'firefox', userDataDir: h('.mozilla', 'firefox') },
  ];
}

/** Mirrors `browser/browser_darwin.go` `platformBrowsers()` (Safari omitted in TS for now). */
export function darwinConfigs(): BrowserConfig[] {
  const lib = (...p: string[]) => h('Library', 'Application Support', ...p);
  return [
    { key: 'chrome', displayName: 'Chrome', kind: 'chromium', userDataDir: lib('Google', 'Chrome') },
    { key: 'edge', displayName: 'Microsoft Edge', kind: 'chromium', userDataDir: lib('Microsoft Edge') },
    { key: 'chromium', displayName: 'Chromium', kind: 'chromium', userDataDir: lib('Chromium') },
    { key: 'chrome-beta', displayName: 'Chrome Beta', kind: 'chromium', userDataDir: lib('Google', 'Chrome Beta') },
    { key: 'opera', displayName: 'Opera', kind: 'chromium-opera', userDataDir: lib('com.operasoftware.Opera') },
    { key: 'opera-gx', displayName: 'OperaGX', kind: 'chromium-opera', userDataDir: lib('com.operasoftware.OperaGX') },
    { key: 'vivaldi', displayName: 'Vivaldi', kind: 'chromium', userDataDir: lib('Vivaldi') },
    { key: 'coccoc', displayName: 'CocCoc', kind: 'chromium', userDataDir: lib('Coccoc') },
    { key: 'brave', displayName: 'Brave', kind: 'chromium', userDataDir: lib('BraveSoftware', 'Brave-Browser') },
    { key: 'yandex', displayName: 'Yandex', kind: 'chromium-yandex', userDataDir: lib('Yandex', 'YandexBrowser') },
    { key: 'arc', displayName: 'Arc', kind: 'chromium', userDataDir: lib('Arc', 'User Data') },
    { key: 'firefox', displayName: 'Firefox', kind: 'firefox', userDataDir: lib('Firefox', 'Profiles') },
  ];
}

export function platformBrowserConfigs(): BrowserConfig[] {
  switch (process.platform) {
    case 'win32':
      return windowsConfigs();
    case 'darwin':
      return darwinConfigs();
    default:
      return linuxConfigs();
  }
}
