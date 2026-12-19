# 0006. staging 대신 Worker Previews

- 상태: 제안. 언제 없앨지는 0022 가 정했다
- 날짜: 2026-11-28

## 맥락

지금은 `staging` 브랜치가 `rhseung-staging` worker 와 `stg.rhseung.me` 로 가고, Access 가 그 앞을
막는다. staging 의 실제 쓰임은 "막혀 있는 WIP 를 미리 보는 것" 이었다. staging 과 production 은 같은
binding 을 쓴다.

## 결정

- staging worker, `stg.rhseung.me`, `wrangler.jsonc` 의 `env.staging` 을 없앤다.
- 미리보기는 두 가지로 나눈다.
  - 콘텐츠 초안: admin 의 미리보기 (0004 의 `draft`, `wip` 상태).
  - 코드 변경: 브랜치마다 **Worker Previews**.
- Preview 는 workers.dev 주소에 noindex 헤더가 자동으로 붙고, Access 로 막는다.
- Preview 는 자기 vars, secret, binding 을 가진다. D1 은 production 과 다른 database 를 묶는다.
- cron 과 route 는 production 에만 있다.

## 결과

- Workers Builds 를 Worker Previews 로 바꾸는 것은 **한 번뿐이고 되돌릴 수 없다.** 배포 명령은
  `cf previews deploy` 다.
- 정리할 것: Access 앱 `rhseung staging`, 정책 `me` 와 `render`, 어느 앱에도 붙지 않은 `bypass` 정책,
  service token `stg-render`, Builds trigger `staging`.
- `docs/deploy.md` 는 staging Access 를 "worker 에 붙은 정책" 이라고 적지만 실제로는 hostname 기반
  self-hosted 앱이다. 재작성 때 문서를 고친다.
