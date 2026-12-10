/**
 * Server configuration. Public Firebase identifiers come from `firebase-applet-config.json`
 * (the same file the browser uses); environment variables override them.
 */
import fs from 'fs';
import path from 'path';

let fileConfig: { projectId?: string; firestoreDatabaseId?: string } | null = null;

function readFileConfig() {
  if (fileConfig) return fileConfig;
  try {
    fileConfig = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'firebase-applet-config.json'), 'utf8'));
  } catch {
    fileConfig = {};
  }
  return fileConfig!;
}

export const firebaseProjectId = () => process.env.FIREBASE_PROJECT_ID || readFileConfig().projectId || '';
export const firestoreDatabaseId = () =>
  process.env.FIRESTORE_DATABASE_ID || readFileConfig().firestoreDatabaseId || '(default)';

/**
 * Public site address used in canonical URLs, sitemaps and feeds. No trailing slash.
 * Deploy setting SITE_URL (required in production, checked at start-up by `productionConfigProblems`);
 * on a developer machine it falls back to this server's own localhost address.
 */
export const siteUrl = () =>
  (process.env.SITE_URL || `http://localhost:${Number(process.env.PORT) || 3000}`).trim().replace(/\/+$/, '');

/** Problems that stop a production server from starting (empty list: fine). */
export function productionConfigProblems(env: Record<string, string | undefined> = process.env): string[] {
  const problems: string[] = [];
  const url = (env.SITE_URL || '').trim();
  if (!url) problems.push('SITE_URL is not set. Set it to the public address, for example https://example.com');
  else if (!/^https?:\/\/[^/\s]+\/?$/i.test(url)) problems.push(`SITE_URL must be just the address, like https://example.com (got "${url}")`);
  return problems;
}
