// Deploys firestore.rules and firestore.indexes.json to the project's named Firestore database.
// firebase.json names no database (the emulators need it that way), so a plain `firebase deploy` would target
// "(default)", which this project does not have. Project and database come from firebase-applet-config.json.
// Usage: npm run deploy:firestore            (rules + indexes)
//        npm run deploy:firestore -- rules   (or: indexes)
// Plain Node (no bash), so it runs the same from PowerShell, cmd, macOS and Linux.
// Owner accounts come from OWNER_EMAILS (environment or .env) and are written into a temporary copy of the rules.
import 'dotenv/config';
import { spawnSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseOwnerEmails, rulesWithOwners } from './firestore-owners.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(root, 'firebase-applet-config.json'), 'utf8'));
const projectId = cfg.projectId;
const databaseId = cfg.firestoreDatabaseId || '(default)';
const target = process.argv[2] || 'all';
const only = { all: 'firestore:rules,firestore:indexes', rules: 'firestore:rules', indexes: 'firestore:indexes' }[target];
if (!only) {
  console.error(`Unknown target: ${target} (use rules or indexes)`);
  process.exit(1);
}
if (!projectId) {
  console.error('firebase-applet-config.json has no projectId');
  process.exit(1);
}

const owners = parseOwnerEmails(process.env.OWNER_EMAILS);
if (target !== 'indexes' && !owners.length) {
  console.error('OWNER_EMAILS is not set: nobody would be an owner. Set it (comma-separated) in the environment or .env, then run again.');
  process.exit(1);
}
const rulesFile = `firestore.deploy.${process.pid}.rules`;
writeFileSync(join(root, rulesFile), rulesWithOwners(readFileSync(join(root, 'firestore.rules'), 'utf8'), owners));
const configFile = join(root, `firebase.deploy.${process.pid}.json`);
writeFileSync(configFile, JSON.stringify({ firestore: { database: databaseId, rules: rulesFile, indexes: 'firestore.indexes.json' } }));
const cleanup = () => {
  rmSync(configFile, { force: true });
  rmSync(join(root, rulesFile), { force: true });
};
console.log(`Deploying ${only} to project ${projectId}, database ${databaseId}${target !== 'indexes' ? `, owners: ${owners.join(', ')}` : ''}`);
const args = ['firebase', 'deploy', '--only', only, '--config', configFile, '--project', projectId];
if (process.env.DEPLOY_DRY_RUN) {
  console.log(`Dry run: npx ${args.join(' ')}`);
  cleanup();
  process.exit(0);
}
// shell: true lets Windows find npx.cmd; the arguments are fixed strings from this file and the config.
const res = spawnSync('npx', args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
cleanup();
process.exit(res.status ?? 1);
