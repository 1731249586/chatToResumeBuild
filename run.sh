#!/bin/bash

echo "Starting OpenResume..."
echo ""

# Kill any existing processes on ports 3000 and 8000
echo "Checking ports..."

# Try lsof first (macOS), fall back to fuser (Linux)
if command -v lsof &> /dev/null; then
    lsof -ti:3000 | xargs -r kill -9 2>/dev/null
    lsof -ti:8000 | xargs -r kill -9 2>/dev/null
elif command -v fuser &> /dev/null; then
    fuser -k 3000/tcp 2>/dev/null
    fuser -k 8000/tcp 2>/dev/null
else
    echo "Warning: Neither lsof nor fuser found. Manual process cleanup may be needed."
fi

echo ""
echo "Starting Python API server on port 8000..."
cd "$(dirname "$0")/api"
nohup python main.py > ../api.log 2>&1 &
API_PID=$!
echo "API server started (PID: $API_PID)"

echo ""
echo "Waiting for API server to start..."
sleep 3

echo ""
echo "Starting Next.js frontend on port 3000..."
cd "$(dirname "$0")"
npm run dev &
FRONTEND_PID=$!
echo "Frontend started (PID: $FRONTEND_PID)"

echo ""
echo "================================================"
echo "OpenResume is starting..."
echo "- API Server: http://localhost:8000"
echo "- Frontend: http://localhost:3000"
echo "- API Log: api.log"
echo "================================================"
echo ""
echo "Press Ctrl+C to stop"

# Save PIDs for cleanup
echo "$API_PID" > .api.pid
echo "$FRONTEND_PID" > .frontend.pid

# Wait for user interrupt
wait
