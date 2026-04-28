import { chromiumTimeToDate, dateToIso } from '../time/chromium.js';
import { openSqliteCopy } from '../sqlite/open.js';
import type { DownloadRow } from './types.js';

const Q = `SELECT target_path, tab_url, total_bytes, start_time, end_time, mime_type FROM downloads`;

export async function extractChromiumDownloads(historyPath: string): Promise<DownloadRow[]> {
  const db = await openSqliteCopy(historyPath);
  try {
    const stmt = db.prepare(Q);
    stmt.bind();
    const rows: DownloadRow[] = [];
    while (stmt.step()) {
      const r = stmt.getAsObject() as {
        target_path: string;
        tab_url: string;
        total_bytes: number | bigint;
        start_time: number | bigint;
        end_time: number | bigint;
        mime_type: string;
      };
      const st = typeof r.start_time === 'bigint' ? r.start_time : BigInt(r.start_time);
      const en = typeof r.end_time === 'bigint' ? r.end_time : BigInt(r.end_time);
      rows.push({
        url: r.tab_url ?? '',
        target_path: r.target_path ?? '',
        mime_type: r.mime_type ?? '',
        total_bytes: Number(r.total_bytes ?? 0),
        start_time: dateToIso(chromiumTimeToDate(st)),
        end_time: dateToIso(chromiumTimeToDate(en)),
      });
    }
    stmt.free();
    rows.sort((a, b) => (a.start_time < b.start_time ? 1 : a.start_time > b.start_time ? -1 : 0));
    return rows;
  } finally {
    db.close();
  }
}
