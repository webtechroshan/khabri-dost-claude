// Deploys firestore.rules and firestore.indexes.json to the project's named Firestore database.
// firebase.json names no database (the emulators need it that way), so a plain `firebase deploy` would target
// "(default)", which this project does not have. Project and database come from firebase-applet-config.json.
// Usage: npm run deploy:firestore            (rules + indexes)
//        npm run deploy:firestore -- rules   (or: indexes)
// Plain Node (no bash), so it runs the same from PowerShell, cmd, macOS and Linux.
import { spawnSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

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

const configFile = join(root, `firebase.deploy.${process.pid}.json`);
writeFileSync(configFile, JSON.stringify({ firestore: { database: databaseId, rules: 'firestore.rules', indexes: 'firestore.indexes.json' } }));
console.log(`Deploying ${only} to project ${projectId}, database ${databaseId}`);
const args = ['firebase', 'deploy', '--only', only, '--config', configFile, '--project', projectId];
if (process.env.DEPLOY_DRY_RUN) {
  console.log(`Dry run: npx ${args.join(' ')}`);
  rmSync(configFile, { force: true });
  process.exit(0);
}
// shell: true lets Windows find npx.cmd; the arguments are fixed strings from this file and the config.
const res = spawnSync('npx', args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
rmSync(configFile, { force: true });
process.exit(res.status ?? 1);
