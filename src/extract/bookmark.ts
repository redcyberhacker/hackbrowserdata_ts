import { readFileSync } from 'node:fs';
import { chromiumTimeToDate, dateToIso } from '../time/chromium.js';
import type { BookmarkRow } from './types.js';

interface BmNode {
  type?: string;
  id?: number;
  name?: string;
  url?: string;
  date_added?: string;
  children?: BmNode[];
}

function walk(node: BmNode, folder: string, out: BookmarkRow[]): void {
  const t = node.type ?? '';
  if (t === 'url') {
    const id = typeof node.id === 'number' ? node.id : Number(node.id ?? 0);
    const addedRaw = node.date_added;
    const added = addedRaw !== undefined && addedRaw !== '' ? BigInt(addedRaw as string | number) : 0n;
    out.push({
      id,
      name: node.name ?? '',
      type: t,
      url: node.url ?? '',
      folder,
      created_at: dateToIso(chromiumTimeToDate(added)),
    });
  }
  const kids = node.children;
  if (!Array.isArray(kids)) {
    return;
  }
  const childFolder = node.name ?? folder;
  for (const ch of kids) {
    walk(ch, childFolder, out);
  }
}

export function extractChromiumBookmarks(bookmarksPath: string): BookmarkRow[] {
  const raw = readFileSync(bookmarksPath, 'utf8');
  const j = JSON.parse(raw) as { roots?: Record<string, BmNode> };
  const out: BookmarkRow[] = [];
  const roots = j.roots ?? {};
  for (const node of Object.values(roots)) {
    walk(node, '', out);
  }
  out.sort((a, b) => (a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0));
  return out;
}
