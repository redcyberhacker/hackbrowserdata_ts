import { chromiumTimeToDate, dateToIso } from '../time/chromium.js';
import { openSqliteCopy } from '../sqlite/open.js';
import type { HistoryRow } from './types.js';

const Q = `SELECT url, title, visit_count, last_visit_time FROM urls`;

export async function extractChromiumHistory(historyPath: string): Promise<HistoryRow[]> {
  const db = await openSqliteCopy(historyPath);
  try {
    const stmt = db.prepare(Q);
    stmt.bind();
    const rows: HistoryRow[] = [];
    while (stmt.step()) {
      const r = stmt.getAsObject() as {
        url: string;
        title: string;
        visit_count: number;
        last_visit_time: number | bigint;
      };
      const lv = typeof r.last_visit_time === 'bigint' ? r.last_visit_time : BigInt(r.last_visit_time);
      rows.push({
        url: r.url ?? '',
        title: r.title ?? '',
        visit_count: Number(r.visit_count ?? 0),
        last_visit: dateToIso(chromiumTimeToDate(lv)),
      });
    }
    stmt.free();
    rows.sort((a, b) => b.visit_count - a.visit_count);
    return rows;
  } finally {
    db.close();
  }
}
