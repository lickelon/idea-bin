#!/usr/bin/env bash

set -euo pipefail

if [[ ! -f .env.local ]]; then
  echo ".env.local이 없습니다."
  exit 1
fi

set -a
source ./.env.local
set +a

domain="${DOMAIN:?DOMAIN이 필요합니다.}"
email="${LETSENCRYPT_EMAIL:?LETSENCRYPT_EMAIL이 필요합니다.}"
staging="${LETSENCRYPT_STAGING:-0}"

cp ./nginx/http.conf ./nginx/default.conf
docker compose --env-file .env.local up -d postgres app nginx

certbot_args=(
  certonly
  --webroot
  -w /var/www/certbot
  -d "${domain}"
  --email "${email}"
  --agree-tos
  --non-interactive
  --rsa-key-size 4096
  --keep-until-expiring
)

if [[ "${staging}" == "1" ]]; then
  certbot_args+=(--staging)
fi

docker compose --env-file .env.local run --rm certbot "${certbot_args[@]}"
cp ./nginx/https.conf ./nginx/default.conf
docker compose --env-file .env.local up -d nginx
docker compose --env-file .env.local exec nginx nginx -s reload
