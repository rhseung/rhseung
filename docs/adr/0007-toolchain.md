# 0007. Vite+, Oxlint, TypeScript 7

- 상태: TypeScript 7 은 확정, 나머지는 제안. Panda 2 는 0017 이 뺐다가 0018 이 확정했다. lint 규칙과 패키지 매니저는 0023
- 날짜: 2026-11-28

## 맥락

사용자는 "충분히 유명한 것 중 가장 앞선 것" 을 원한다. 지금은 ESLint 10 과 플러그인 10개,
typescript-eslint, Prettier, husky, TypeScript 6.0 이다.

`AGENTS.md` 의 "TypeScript 는 6.x 고정" 은 template 에서 온 첫 커밋(`84ddfb5`)에 들어 있고 이유가
기록돼 있지 않다. typescript-eslint 와 `astro check` 가 TS 7 에 아직 없는 프로그래밍 API 를 쓰기
때문으로 추정한다.

## 결정

- **TypeScript 7** (Go 네이티브, 2026-07 정식)로 간다. 고정 규칙은 재작성 저장소에서만 푼다.
  지금 저장소의 규칙은 그대로 둔다.
- **Vite+** 로 도구를 모은다.
  - lint: Oxlint (`vp lint`). 타입 정보를 쓰는 lint 가 2026-07 에 안정판이 됐다.
  - format: Oxfmt (`vp fmt`).
  - test: Vite+ 가 묶어 내는 Vitest. 버전은 Vite+ 를 따라간다.
  - git hook: Vite+ 내장. husky 가 빠진다.
- 스타일은 **Panda 2** (Rust 컴파일러, API 는 같음, ESM 전용, Node 22 이상).
- **React Compiler 1.0** 을 켠다. `@vitejs/plugin-react` 6.1 부터 Oxc 로 Babel 없이 돈다.
- Cloudflare 설정은 cf CLI 와 `cloudflare.config.ts`, Worker 타입은 `cf workers types` 로 만든다.
  `@cloudflare/workers-types` 가 빠진다.
- 순수 로직 테스트 환경은 jsdom 대신 node 다.

## 결과

- lint 규칙 대부분(jsx-a11y, import, react-hooks, React Compiler)은 Oxlint 에 기본으로 있다.
- `eslint-plugin-boundaries` 와 `eslint-plugin-check-file` 은 Oxlint JS plugin 위에서 돌려야 한다.

## 확인할 것

- Oxlint JS plugin 은 아직 alpha 다. boundaries 와 check-file 이 돌지 않으면 그 두 규칙만 ESLint 로
  따로 돌린다.
- TS 7.0 에는 프로그래밍 API 가 없고 7.1 에서 들어온다. Storybook docgen 처럼 그 API 에 기대는
  도구가 도는지 본다.
- Storybook addon-vitest 가 Vite+ 에 묶인 Vitest 와 맞물리는지.
- Oxfmt 1.0 정식 여부.
- Vite+ 1.8 의 `vp config` 는 공유 `.git/config` 의 `hooksPath` 를 바꾼다. worktree 에서 돌리지 않는다.
