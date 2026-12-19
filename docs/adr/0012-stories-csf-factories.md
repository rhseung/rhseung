# 0012. story 는 CSF Factories

- 상태: 확정
- 날짜: 2026-11-28

## 맥락

지금 story 는 CSF 3 이다. meta 를 default export 하고 `satisfies Meta<typeof X>`,
`StoryObj<typeof meta>` 로 타입을 맞춘다. 이 저장소에서는 story 가 곧 테스트다.

## 결정

- **CSF Factories** 로 쓴다 (Storybook 11).
- `.storybook/preview.ts` 에서 `definePreview` 로 preview 를 만들고, story 파일은
  `preview.meta()` 와 `meta.story()` 로 만든다. preview 는 package.json `imports` 의
  `#.storybook/preview` 로 불러온다.

## 결과

- 제네릭 보일러플레이트가 빠진다.
- preview 에 등록한 addon 의 `parameters` 에 타입이 붙는다.
- 변형은 `Primary.extend()` 로 만든다.
- 테스트 코드에서 `Primary.Component` 와 `Primary.run()` 으로 story 를 바로 쓴다.

## 확인한 것 (2026-12-16)

- story 파일은 meta 를 default export 하지 않아도 된다. default export 예외는 `.storybook/` 설정 파일에만 둔다.
- story 는 `vp test` 의 `storybook:light`, `storybook:dark` 프로젝트로 Playwright chromium 에서 돈다.
  a11y 위반은 실패다(`a11y.test: 'error'`). 툴바에서 테마, 언어, 영역 색을 바꿔 본다.
- Storybook 과 vitest 에서는 Cloudflare, Start 플러그인을 뺀다 (`STORYBOOK`, `VITEST` 환경 변수).
