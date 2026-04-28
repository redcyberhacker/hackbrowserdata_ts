/**
 * JSON row shapes produced by the Go tool (`dump -f json`), for consumers
 * and for a future TS exporter.
 */

export type GoTimeString = string;

export interface DumpRowBase {
  browser: string;
  profile: string;
}

export interface LoginEntryRow extends DumpRowBase {
  url: string;
  username: string;
  password: string;
  created_at: GoTimeString;
}

export interface CookieEntryRow extends DumpRowBase {
  host: string;
  path: string;
  name: string;
  value: string;
  is_secure: boolean;
  is_http_only: boolean;
  has_expire: boolean;
  is_persistent: boolean;
  expire_at: GoTimeString;
  created_at: GoTimeString;
}

export interface BookmarkEntryRow extends DumpRowBase {
  id: number;
  name: string;
  type: string;
  url: string;
  folder: string;
  created_at: GoTimeString;
}

export interface HistoryEntryRow extends DumpRowBase {
  url: string;
  title: string;
  visit_count: number;
  last_visit: GoTimeString;
}

export interface DownloadEntryRow extends DumpRowBase {
  url: string;
  target_path: string;
  mime_type: string;
  total_bytes: number;
  start_time: GoTimeString;
  end_time: GoTimeString;
}

export interface CreditCardEntryRow extends DumpRowBase {
  guid: string;
  name: string;
  number: string;
  exp_month: string;
  exp_year: string;
  nick_name: string;
  address: string;
  cvc: string;
  comment: string;
}

export interface ExtensionEntryRow extends DumpRowBase {
  name: string;
  id: string;
  description: string;
  version: string;
  homepage_url: string;
  enabled: boolean;
}

export interface StorageEntryRow extends DumpRowBase {
  is_meta: boolean;
  url: string;
  key: string;
  value: string;
}
