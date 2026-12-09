#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# This VM's shared bridge cannot resolve package registries during builds.
# Use host networking for dependency downloads only.
docker buildx build --allow=network.host --network=host --load \
  --tag phuoc-os-backend ./backend
docker buildx build --allow=network.host --network=host --load \
  --build-arg NEXT_PUBLIC_API_URL=/api --tag phuoc-os-frontend -f frontend/Dockerfile .
docker compose --profile web up -d --no-build --wait
