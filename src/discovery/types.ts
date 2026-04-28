export type BrowserKind = 'chromium' | 'chromium-yandex' | 'chromium-opera' | 'firefox';

export interface BrowserConfig {
  key: string;
  displayName: string;
  kind: BrowserKind;
  /** May contain `*` before glob expansion (Windows MSIX paths). */
  userDataDir: string;
}

export interface DiscoveredProfile {
  browserKey: string;
  browserName: string;
  profileName: string;
  profileDir: string;
  /** `firefox` profiles are listed but not dumped by this TS build. */
  engine: 'chromium' | 'firefox';
  /** Chromium engine variant (password DB path / crypto). */
  chromiumKind?: BrowserKind;
}
