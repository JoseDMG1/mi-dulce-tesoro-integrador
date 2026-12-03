#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ ! -f .env ]]; then
  printf 'Copia .env.example a .env y configura MySQL y DeepSeek.\n' >&2
  exit 1
fi
docker compose up -d --build --wait
