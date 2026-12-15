# 0018. 스타일은 Panda 2, 값은 전부 config 에 둔다

- 상태: 확정
- 날짜: 2026-11-28

## 맥락

0017 은 Panda 를 빼고 대안을 정하지 않았다. 2026-11-28 에 같은 Chip(Base UI Toggle, 크기 variant,
눌림 상태, 부모 hover)과 잔디밭 칸을 StyleX 0.19.2, vanilla-extract 1.21.3, Panda 2.6.0 으로 짜서
Vite 8 빌드와 `tsc` 로 비교했다.

사용자의 기준은 **하드코딩을 하지 않는 것**이다. 타입 세이프하면 문자열이어도 괜찮다. 싫은 것은
컴포넌트에 박힌 값(`inset 0 0 0 1px ...`, `press(0.96)`)과 그 자리에서 쓰는 작은 문법
(`{colors.text}` 를 끼운 문자열, `&[data-pressed]`)이다.

날 값을 넣었을 때 각 라이브러리가 잡은 것은 다음과 같다.

| 넣은 것                      | StyleX    | vanilla-extract    | Panda (`strictTokens`) |
| ---------------------------- | --------- | ------------------ | ---------------------- |
| 속성 오타 `colr`             | 통과      | tsc 에러           | tsc 에러               |
| 잘못된 값 `display: 'flexx'` | 통과      | 통과               | tsc 에러               |
| 토큰 밖의 값 `height: 24`    | 막지 못함 | 막지 못함          | tsc 에러, lint 에러    |
| 토큰 밖의 색 `color: 'red'`  | 막지 못함 | `sprinkles` 에서만 | tsc 에러, lint 에러    |
| 탈출구 `color: '[red]'`      | 해당 없음 | 해당 없음          | lint 에러              |

vanilla-extract 는 `.css.ts` 를 빌드 때 실행해서 함수로 API 를 짜기 쉽다. 하지만 토큰을 쓰는 것은
약속일 뿐이고 날 값을 막지 못한다. Panda 는 tsc 와 lint 로 막는다.

Panda 2 는 2026-09-29 에 나왔다. 추출기가 Rust (Oxc) 로 바뀌었고, 공식 `@pandacss/vite` 플러그인이
생겼다. lint 플러그인은 빌드와 같은 엔진으로 돌고 Oxlint 에서도 돈다 (alpha).

## 결정

- 스타일은 **Panda 2** 로 쓴다. 0017 을 대체한다. `@pandacss/dev` 는 `-E` 로 정확한 버전에 고정한다.
- 빌드는 **`@pandacss/vite` 에 `transform: true`** 를 켠다. PostCSS 설정은 두지 않는다.
- **값은 전부 config 에 둔다.** 컴포넌트에는 이름만 쓴다.
  - 단일 값은 token (`sizes.control.sm`, `radii.pill`, `opacity.quiet`).
  - 복합 값은 semantic token (`shadows.hairline`, `colors.line`).
  - 동작은 utility (`pressDepth: 'base'` 가 `:active` 에 `scale` 을 넣는다).
  - 상태는 condition. `hover` 는 `@media (hover: hover)` 안에 둔다. 객체 형태와 `'@slot'` 으로 쓴다.
- 컴포넌트가 쓰는 색은 semantic token 이다. primitive token 은 semantic token 을 정의할 때만 쓴다.
- 스타일은 `cva`/`sva` 로 컴포넌트 옆에 둔다. 여러 feature 가 쓰는 공용 컴포넌트만 config recipe 나
  slot recipe 로 올린다.
- Base UI 가 주는 상태(`pressed`, `open` 등)는 선택자가 아니라 **variant** 로 받는다.
  `className={(state) => chip({ pressed: state.pressed })}`.
- 런타임 값은 variant 로 바꿔서 넘긴다. 정말 연속적인 값만 CSS 변수로 넘긴다.
- 스타일 헬퍼 함수는 되도록 만들지 않는다. 만들 때는 **이름 있는 export 함수**로만 만든다.
- 하드코딩은 사람이 아니라 도구가 막는다.
  - config 에 `strictTokens: true`, `strictPropertyValues: true`.
  - Oxlint 에 `@pandacss/eslint-plugin/oxlint` 를 넣고 `prefer-token` (모든 범주), `no-dynamic-styling`,
    `no-primitive-token`, `extraction-diagnostics` 를 error 로 켠다.

## 결과

- 지금 사이트의 Panda 규칙과 `panda-here` skill 의 대부분을 이어 쓸 수 있다. 1 에서 2 로 바뀐 점은
  옮길 때 고친다.
- `styled-system/` 생성물이 생긴다. 지금처럼 편집하지도 커밋하지도 않는다.
- 0015 의 토큰(무채색, 원색 9 개와 역할 5 개, 모션)은 Panda token 과 semantic token 으로 옮긴다.
  모션 값은 CSS 변수가 되므로 `prefers-reduced-motion` 에서 한 곳만 바꾼다.
- 0007 의 "스타일은 Panda 2" 가 다시 맞게 된다.
- Panda 2 는 ESM 전용이고 Node 22 이상이 필요하다. `@pandacss/preset-base` 를 `presets` 에 직접 넣어야
  한다.

## 지켜야 하는 것 (spike 에서 겪은 것)

- **객체에 넣은 헬퍼(`on.hover()`)와 함수로 만든 토큰 객체는 추출되지 않는다.** tsc 는 통과하고
  CSS 만 빠진다. 펼친 `...on.hover()` 는 lint 도 잡지 못했다. 이름 있는 함수(`hover()`)는 펼쳐도,
  다른 헬퍼를 불러도 추출된다.
- **config recipe 에 런타임 값(`state.pressed`)을 넘기면 CSS 가 하나도 나오지 않는다.** recipe 에
  `staticCss: ['*']` 를 둔다. `cva` 는 모든 variant 를 만들어서 이 문제가 없다.
- 상태 variant 와 hover 가 같은 속성을 건드리면, 상태 쪽에도 hover 값을 같이 적는다. 그렇지 않으면
  눌린 Chip 에 마우스를 올렸을 때 hover 색이 이긴다.
- 배열 조건은 deprecated 다. `containerSizes` 는 `containers` 로 바뀌었고, 옛 키는 경고 없이 무시된다.

## 확인할 것

- Takumi(0014, 0016) 와 스타일을 나눠 쓸 수 있는지. `css()` 를 Bun 스크립트에서 부르고, `panda cssgen`
  결과를 Takumi 의 `css` 옵션에 넘겨 본다.
- 투명도 수정자 `{colors.text/9}` 로 `colors.line` 같은 `color-mix` 정의를 대신할 수 있는지.
- `@pandacss/vite` 가 Vite+ (Rolldown), Storybook, React Compiler, TanStack Start 와 같이 도는지.
- Oxlint JS 플러그인(alpha)이 CI 에서 안정적으로 도는지.
- `hover` condition 의 `@media (hover: hover)` 가 recipe 와 utility 양쪽에서 나오는지.
