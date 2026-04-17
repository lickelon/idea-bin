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

mkdir -p ./certbot ./nginx

if [[ -f "./certbot/conf/live/${domain}/fullchain.pem" && -f "./certbot/conf/live/${domain}/privkey.pem" ]]; then
  cp ./nginx/https.conf ./nginx/default.conf
else
  cp ./nginx/http.conf ./nginx/default.conf
fi
