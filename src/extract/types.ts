/** Rows aligned with Go `types` + dump CSV/JSON field names. */
export interface PasswordRow {
  url: string;
  username: string;
  password: string;
  created_at: string;
}

export interface CookieRow {
  host: string;
  path: string;
  name: string;
  value: string;
  is_secure: boolean;
  is_http_only: boolean;
  has_expire: boolean;
  is_persistent: boolean;
  expire_at: string;
  created_at: string;
}

export interface HistoryRow {
  url: string;
  title: string;
  visit_count: number;
  last_visit: string;
}

export interface BookmarkRow {
  id: number;
  name: string;
  type: string;
  url: string;
  folder: string;
  created_at: string;
}

export interface DownloadRow {
  url: string;
  target_path: string;
  mime_type: string;
  total_bytes: number;
  start_time: string;
  end_time: string;
}

export interface CookieEditorRow {
  domain: string;
  expirationDate: number;
  httpOnly: boolean;
  name: string;
  path: string;
  secure: boolean;
  value: string;
}
