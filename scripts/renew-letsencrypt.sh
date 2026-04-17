#!/usr/bin/env bash

set -euo pipefail

if [[ ! -f .env.local ]]; then
  echo ".env.local이 없습니다."
  exit 1
fi

docker compose --env-file .env.local run --rm certbot renew --webroot -w /var/www/certbot
docker compose --env-file .env.local exec nginx nginx -s reload
