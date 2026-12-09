#!/usr/bin/env bash
# Deploys firestore.rules and firestore.indexes.json to the project's named Firestore database.
# firebase.json names no database (the emulators need it that way), so a plain `firebase deploy` would target
# "(default)", which this project does not have. Project and database come from firebase-applet-config.json.
# Usage: npm run deploy:firestore            (rules + indexes)
#        npm run deploy:firestore -- indexes (only one of: rules, indexes)
set -euo pipefail
cd "$(dirname "$0")/.."
PROJECT_ID=$(node -p "require('./firebase-applet-config.json').projectId")
DATABASE_ID=$(node -p "require('./firebase-applet-config.json').firestoreDatabaseId || '(default)'")
case "${1:-all}" in
  all) ONLY="firestore:rules,firestore:indexes" ;;
  rules|indexes) ONLY="firestore:$1" ;;
  *) echo "Unknown target: $1 (use rules or indexes)" >&2; exit 1 ;;
esac
CONFIG=$(mktemp ./firebase.deploy.XXXXXX.json)
trap 'rm -f "$CONFIG"' EXIT
printf '{ "firestore": { "database": "%s", "rules": "firestore.rules", "indexes": "firestore.indexes.json" } }\n' "$DATABASE_ID" > "$CONFIG"
echo "Deploying $ONLY to project $PROJECT_ID, database $DATABASE_ID"
npx firebase deploy --only "$ONLY" --config "$CONFIG" --project "$PROJECT_ID"
