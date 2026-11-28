
#!/bin/bash

set -euo pipefail

# Project root directory
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cd "$PROJECT_ROOT"

echo "Starting deployment..."

# Pull latest code
git pull origin master

# Build and start production containers
docker compose \
    -f docker-compose.yml \
    -f docker-compose.prod.yml \
    up -d --build

# Remove unused Docker resources
docker image prune -f

echo "Deployment completed successfully!"
