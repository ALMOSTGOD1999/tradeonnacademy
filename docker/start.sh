#!/bin/sh
set -e

echo "Starting Tradeonn Academy..."

# Start backend in background
cd /app/backend
node build/bin/server.js &

# Start frontend (serve static files)
cd /app/frontend
serve -s dist -l 3000 &

# Wait for any process to exit
wait -n

# Exit with status of process that exited first
exit $?
