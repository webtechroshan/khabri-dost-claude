#!/usr/bin/env bash
# Local look-and-feel preview with sample ("नमूना") content: emulators + production build. Never production.
# npm run preview:local   → prints the URL; Ctrl+C stops the server and the emulators.
set -euo pipefail
if [ -z "${FIRESTORE_EMULATOR_HOST:-}" ]; then
  PROJECT_ID=$(node -p "require('./firebase-applet-config.json').projectId")
  exec npx firebase emulators:exec --only firestore,auth --project "$PROJECT_ID" "bash scripts/preview-local.sh"
fi
export VITE_FIRESTORE_EMULATOR="$FIRESTORE_EMULATOR_HOST"
export VITE_AUTH_EMULATOR="${FIREBASE_AUTH_EMULATOR_HOST:-127.0.0.1:9099}"
PORT="${PORT:-$(node -e "const s=require('net').createServer().listen(0,()=>{console.log(s.address().port);s.close()})")}"
node scripts/demo-seed.mjs
npm run build -- --outDir dist-e2e --emptyOutDir > /dev/null
echo "Preview: http://localhost:$PORT   (Ctrl+C to stop)"
SITE_URL="http://localhost:$PORT" KD_DIST_DIR=dist-e2e PORT="$PORT" node --import tsx server.ts
