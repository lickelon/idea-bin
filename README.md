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
- 운영 환경 실행: `just prod-up`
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

## 운영 환경 배포 (Nginx)

Nginx를 리버스 프록시로 사용할 때, 클라이언트가 `X-Forwarded-For` 헤더를 위조해 rate limit을 우회하지 못하도록 반드시 아래 설정을 추가해야 합니다.

```nginx
location / {
    proxy_pass http://localhost:3000;
    proxy_set_header X-Real-IP       $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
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
