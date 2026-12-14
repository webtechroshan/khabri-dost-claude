import type { NewsArticle } from '../types/news';
import { articlePath } from './articleSeo';

/** Columns of the spreadsheet (CSV) download; the JSON download keeps every field. */
const COLUMNS: Array<[string, (a: NewsArticle) => unknown]> = [
  ['id', (a) => a.id],
  ['title', (a) => a.title],
  ['status', (a) => a.status || 'published'],
  ['category', (a) => a.category],
  ['section', (a) => a.subcategory],
  ['address', (a) => articlePath(a)],
  ['writer', (a) => a.authorName],
  ['created', (a) => a.createdAt],
  ['published', (a) => a.publishedAt],
  ['updated', (a) => a.updatedAt],
  ['tags', (a) => (a.tags || []).join(', ')],
  ['views', (a) => a.viewsCount],
  ['summary', (a) => a.summary],
  ['seo title', (a) => a.seoTitle],
  ['seo description', (a) => a.seoDescription],
  ['image', (a) => a.imageUrl],
];

/** One CSV cell. Text that a spreadsheet would run as a formula (= + - @) gets a leading apostrophe. */
function cell(v: unknown): string {
  let s = v === undefined || v === null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Stories as CSV, with a byte-order mark so Excel reads Hindi text as UTF-8. */
export function storiesToCsv(list: NewsArticle[]): string {
  const rows = [COLUMNS.map(([h]) => h), ...list.map((a) => COLUMNS.map(([, get]) => get(a)))];
  return '﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

/** Stories to download: trash only when asked for, newest first. */
export function storiesForExport(list: NewsArticle[], withTrash: boolean): NewsArticle[] {
  return list
    .filter((a) => withTrash || a.status !== 'trash')
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
}
