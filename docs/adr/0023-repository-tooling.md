# 0023. 저장소 도구: Bun, cloudflare/oxlint-config, Vite+ hook

- 상태: lint, 패키지 매니저, hook, CI, GitHub 설정은 확정. Renovate 는 제안
- 날짜: 2026-12-16

## 맥락

0007 은 Vite+, Oxlint, Oxfmt 를 골랐지만 규칙 묶음, 패키지 매니저, hook, CI, GitHub 설정은 정하지
않았다.

## 결정

**패키지 매니저**

- Bun 을 쓴다. `vp create --package-manager bun` 을 지원한다. Bun 에서 막히는 도구가 나오면 pnpm 으로
  바꾸고 이 ADR 을 고친다.

**lint (확정)**

- `@cloudflare/oxlint-config/vite-plus` 를 기반으로 한다. `@nkzw/oxlint-config` 위에 타입 안전 규칙
  (`no-unsafe-*`, non-null 금지, `consistent-type-imports`, floating promise 금지 등)을 더한 설정이다.
  warning 없이 전부 error, category 없이 규칙을 하나씩 켜서 Oxlint 를 올려도 규칙이 저절로 늘지 않는다.
  `typeAware`, `typeCheck` 가 켜져 lint 가 TS 7 컴파일러 오류도 보고한다.
- 정렬은 nkzw 의 `with-sorting` 처럼 perfectionist 로 객체 키, JSX props, interface 를 정렬한다.
- `instanceof` 금지, `import * as` 금지는 그대로 받는다.
- **배열 타입은 `T[]` 만 쓴다.** nkzw 의 `array-type: generic` 을 `array` 로 뒤집는다.
- named export 만 쓴다. default export 는 lint 로 막고 프레임워크가 요구하는 파일만 예외로 둔다.
- 우리 규칙(Panda raw 값 금지, feature 경계, 날 `<img>` 금지, 손으로 쓴 `target="_blank"` 금지)은 그 위에
  얹는다. jsx-a11y 는 기반 설정에 `alt-text` 하나뿐이라 필요한 규칙을 더한다.
- React 이벤트 핸들러는 JSX 파일 override 에서 `no-misused-promises` 의
  `checksVoidReturn: { attributes: false }` 를 준다.

**format**

- Oxfmt. import 정렬과 `package.json` 정렬을 켠다.

**git hook**

- Vite+ hook 을 쓴다. pre-commit 은 `vp staged` 로 staged 파일만 `vp check --fix` 한다. pre-push 는 테스트가 생기면 넣는다.
- 커밋 제목 형식(`type: title`)은 hook 의 정규식 한 줄로 검사한다. commitlint 는 넣지 않는다.
- `vp config` 는 공유 `.git/config` 의 `core.hooksPath` 를 바꾼다. 옛 checkout 이 husky 를 쓰는 동안은
  worktree 에서 돌리지 않는다. 지금은 재작성 worktree 에만
  `git config --worktree core.hooksPath .vite-hooks/_` 로 건다. `vp hooks enable` 은 공유 값까지 덮어쓰므로
  돌렸다면 공유 값을 `.husky/_` 로 되돌린다.

**CI**

- workflow 하나, job 이름은 `ci` (main 의 옛 CI 와 같은 필수 check 이름). install -> `vp check` -> build.
  테스트와 e2e 는 생기면 넣는다. action 은 SHA 로 고정하고 `persist-credentials: false`.
- 배포는 Cloudflare Workers Builds 가 한다. GitHub 에 Cloudflare token 을 두지 않는다 (0001).

**GitHub**

- 기능 PR 은 squash merge 한다. 제목은 PR 제목을 쓴다. merge commit 은 전환 PR(`staging` -> `main`) 하나를
  위해 남긴다. 재작성 이력을 한 커밋으로 뭉개지 않기 위해서다. rebase merge 는 끈다.
- 병합 뒤 브랜치 자동 삭제, auto-merge 허용.
- 룰셋 `main and staging`: PR 필수(승인 0), 필수 check `ci`, force push 와 삭제 금지. 우회 권한은 없다.
- 코드 리뷰는 `rhseung/claude-review-plugin` 을 그대로 쓰되 필수 check 로 두지 않는다.
- (제안) 의존성 갱신은 Renovate. 묶어서 받고 배포 뒤 며칠 지난 버전만 받는다.

## 확인할 것

- Vite+ 가 Bun 에서 `oxlint` 설정과 JS plugin 을 읽는지.
- perfectionist 정렬이 Oxlint JS plugin 으로 도는지.
