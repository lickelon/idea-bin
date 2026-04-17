# 아이디어 쓰레기통

익명으로 버린 아이디어를 공개 피드에 쌓고, 다른 사람이 좋아요, 주워가기, 댓글로 반응할 수 있는 작은 웹 서비스입니다.

## 실행

1. `cp .env.example .env.local`
2. `docker compose up -d`
3. `pnpm install`
4. `pnpm db:push`
5. `pnpm dev`

## just 사용

macOS에서는 `brew install just`로 설치할 수 있습니다.

- 초기 환경 파일 생성: `just init-env`
- 개발 환경 1회 준비: `just dev-setup`
- 개발 서버 실행: `just dev`
- 개발 DB만 실행: `just dev-db-up`
- DB 스키마 반영: `just db-push`
- DB Studio 실행: `just db-studio`
- 운영 환경 빌드: `just prod-build`
- 운영 DB 스키마 반영: `just prod-db-push`
- 운영 업데이트 배포: `just deploy`
- 운영 환경 실행: `just prod-up`
- HTTPS 인증서 발급: `just prod-https-init`
- HTTPS 인증서 갱신: `just prod-cert-renew`
- 운영 환경 종료: `just prod-down`
- 운영 로그 확인: `just prod-logs`
- 검증: `just check`

`just dev`와 `just dev-setup`은 `db:push`를 자동 실행하지 않습니다. 파괴적 변경 확인 프롬프트가 있을 수 있어서, 스키마 반영은 `just db-push`를 명시적으로 실행하도록 분리했습니다.

## 포함 기능

- 익명 또는 선택 닉네임으로 아이디어 작성
- 최신순 피드와 키워드 검색
- 좋아요, 주워가기, 댓글
- 같은 브라우저 기준 15분 이내 수정/삭제
- 운영자는 DB에서 `hidden_at` 값으로 숨김 처리

## 운영 환경 배포 (Nginx + HTTPS)

이 저장소에는 운영용 `nginx`와 `certbot` 구성이 포함되어 있습니다. 기본 스택은 `postgres + app + nginx`이며 외부에는 `nginx`만 노출됩니다.

1. `cp .env.example .env.local`
2. `.env.local`에 `POSTGRES_USER`, `POSTGRES_PASSWORD`, `NEXT_PUBLIC_SITE_URL`, `DOMAIN`, `LETSENCRYPT_EMAIL` 값을 채웁니다.
3. `just prod-build`
4. `just prod-db-push`
5. `just prod-up`
6. DNS에서 `ideab.in`이 이 서버 공인 IP를 가리키는지 확인한 뒤 `just prod-https-init`

코드 업데이트를 반영할 때는 보통 `git pull` 다음에 `just deploy`만 실행하면 됩니다.

기본 포트는 `80`, `443`이며, 변경하려면 `.env.local`에 `NGINX_PORT=8080`, `HTTPS_PORT=8443`처럼 설정하면 됩니다.

로컬에서 앱 컨테이너를 직접 확인할 수 있도록 `127.0.0.1:3000`도 기본으로 열어 두었습니다. 즉 같은 머신에서는 `http://localhost:3000`으로 앱에 바로 붙을 수 있고, 프록시 경유 확인은 `http://localhost`로 보면 됩니다.

`just prod-up`은 인증서가 아직 없으면 HTTP 설정으로 먼저 기동합니다. 이후 `just prod-https-init`가 Let’s Encrypt 실제 인증서를 발급받고 `nginx`를 HTTPS 설정으로 전환합니다.

인증서 갱신은 `just prod-cert-renew`로 실행할 수 있고, 서버 `cron`에 하루 2회 정도 등록하는 편이 안전합니다.

리버스 프록시를 직접 수정할 때는, 클라이언트가 `X-Forwarded-For` 헤더를 위조해 rate limit을 우회하지 못하도록 반드시 아래처럼 원본 헤더를 덮어써야 합니다.

```nginx
location / {
    proxy_pass http://app:3000;
    proxy_set_header X-Real-IP       $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Host            $host;
}
```

`$remote_addr`로 덮어쓰면 클라이언트가 보낸 헤더가 앱에 전달되지 않습니다.

## 주요 명령어

- `pnpm dev`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm db:push`
- `pnpm db:studio`
