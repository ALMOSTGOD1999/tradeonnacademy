#!/bin/sh
set -e

echo "=== Tradeonn Academy ==="

# Start AdonisJS backend on port 3333
echo "[backend]  Starting on :3333"
cd /app/backend
node build/bin/server.js &
BACKEND_PID=$!

# Start frontend SSR server on port 3000
echo "[frontend] Starting on :3000"
cd /app/frontend
node dist/server/index.js &
FRONTEND_PID=$!

echo "[ready]   Frontend → http://0.0.0.0:3000"
echo "[ready]   Backend  → http://0.0.0.0:3333"

# Wait for either process to exit
wait -n $BACKEND_PID $FRONTEND_PID
exit $?
