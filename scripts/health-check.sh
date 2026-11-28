
#!/bin/bash

set -euo pipefail

# Project root directory
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cd "$PROJECT_ROOT"

echo "Checking Docker containers..."

# Check container status
docker compose ps

echo ""
echo "Checking web..."

if curl -fsS http://localhost:3000 > /dev/null; then
    echo "web is UP"
else
    echo "web is DOWN"
fi

echo ""
echo "Checking Backend..."

if curl -fsS http://localhost:5000/health > /dev/null; then
    echo "Backend is UP"
else
    echo "Backend is DOWN"
fi

echo ""
echo "Health check completed!"
