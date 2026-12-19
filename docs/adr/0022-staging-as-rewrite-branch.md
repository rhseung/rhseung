# 0022. 재작성 동안 staging 을 통합 브랜치로 쓴다

- 상태: 확정
- 날짜: 2026-12-16

## 맥락

재작성이 끝날 때까지 `main` 은 지금 Astro 사이트를 계속 배포한다. 재작성 커밋을 모을 브랜치가
필요하다. 0006 은 staging 을 없애기로 했지만 언제 없앨지는 정하지 않았다. staging 은 이미 `main` 에
모두 합쳐져 있어 staging 만 가진 커밋이 없었다.

## 결정

- 재작성은 `staging` 브랜치에서 한다. `main` 으로 fast-forward 한 뒤 옛 파일을 비우고 시작했다.
- 기능 작업은 `staging` 을 base 로 하는 작은 PR 로 넣는다.
- 재작성이 끝나면 `staging` -> `main` PR 하나로 전환한다. 그 뒤 0006 대로 staging 브랜치, staging
  worker, `stg.rhseung.me` Access 설정을 지운다.
- 재작성 동안 옛 사이트를 고칠 일이 생기면 `main` 으로 바로 PR 을 연다.

## 결과

- 만드는 중인 새 사이트를 `stg.rhseung.me` 에서 Access 뒤에 띄워 볼 수 있다.
- staging 의 Workers Builds 설정을 새 앱용으로 바꿨다 (2026-12-16). build 는
  `bun install --frozen-lockfile && bun run build --mode staging`, deploy 는
  `bunx cf deploy --prebuilt --mode staging` 이다. `cloudflare.config.ts` 가 mode 가 `staging` 일 때 worker
  이름을 `rhseung-staging` 으로 바꾼다. production 의 `main` trigger 는 그대로다.
