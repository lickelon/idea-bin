set shell := ["bash", "-uc"]
set dotenv-filename := ".env.local"

default:
  @just --list

init-env:
  @if [ ! -f .env.local ]; then cp .env.example .env.local; echo ".env.local 파일을 만들었습니다. 값을 채워 주세요."; else echo ".env.local 파일이 이미 있습니다."; fi

env-check:
  @test -f .env.local || (echo ".env.local이 없습니다. just init-env를 먼저 실행해 주세요."; exit 1)
  @grep -Eq '^POSTGRES_USER=.+' .env.local || (echo "POSTGRES_USER를 .env.local에 설정해 주세요."; exit 1)
  @grep -Eq '^POSTGRES_PASSWORD=.+' .env.local || (echo "POSTGRES_PASSWORD를 .env.local에 설정해 주세요."; exit 1)
  @grep -Eq '^DATABASE_URL=postgresql://.+' .env.local || (echo "DATABASE_URL을 .env.local에 설정해 주세요."; exit 1)
  @grep -Eq '^DOMAIN=.+' .env.local || (echo "DOMAIN을 .env.local에 설정해 주세요."; exit 1)
  @grep -Eq '^LETSENCRYPT_EMAIL=.+' .env.local || (echo "LETSENCRYPT_EMAIL을 .env.local에 설정해 주세요."; exit 1)
  @! grep -q '<user>' .env.local || (echo "DATABASE_URL의 <user> 값을 실제 값으로 바꿔 주세요."; exit 1)
  @! grep -q '<password>' .env.local || (echo "DATABASE_URL의 <password> 값을 실제 값으로 바꿔 주세요."; exit 1)

install:
  pnpm install

dev-db-up: env-check
  docker compose --env-file .env.local up -d postgres

dev-db-down: env-check
  docker compose --env-file .env.local stop postgres

db-push: env-check
  pnpm db:push

db-studio: env-check
  pnpm db:studio

dev-setup: init-env env-check
  pnpm install
  docker compose --env-file .env.local up -d postgres
  @echo "개발 환경 준비가 끝났습니다."
  @echo "DB 스키마를 반영하려면 just db-push를 실행해 주세요."

dev: env-check
  docker compose --env-file .env.local up -d postgres
  pnpm dev

prod-build: env-check
  docker compose --env-file .env.local build app

prod-db-push: env-check
  docker compose --env-file .env.local up -d postgres
  docker compose --env-file .env.local run --rm migrator pnpm db:push

deploy: env-check
  just prod-build
  just prod-db-push
  just prod-up

prod-up: env-check
  ./scripts/prepare-ssl.sh
  docker compose --env-file .env.local up -d --build

prod-https-init: env-check
  ./scripts/init-letsencrypt.sh

prod-cert-renew: env-check
  ./scripts/renew-letsencrypt.sh

prod-down: env-check
  docker compose --env-file .env.local down

prod-restart: env-check
  docker compose --env-file .env.local down
  docker compose --env-file .env.local up -d --build

prod-logs service="app": env-check
  docker compose --env-file .env.local logs -f {{service}}

prod-ps: env-check
  docker compose --env-file .env.local ps

check: env-check
  pnpm lint
  pnpm typecheck
  pnpm build
