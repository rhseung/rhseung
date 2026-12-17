# 0039. 숫자만 있는 큰 글자는 Allo 로 쓴다

- 상태: 확정. 0011 (폰트는 npm 에서) 을 따른다
- 날짜: 2026-12-17

## 맥락

관리 화면 개요 카드처럼 숫자가 대표가 되는 자리에서 Pretendard 숫자가 딱딱해 보였다. 둥근 글꼴 후보(Nunito,
Quicksand, M PLUS Rounded 1c, Varela Round, Rubik, Allo)를 같은 카드에 그려 비교했다. Allo 는 Inter 를
바탕으로 둥글기 축(`ROND`)을 더한 글꼴이라, 같은 Inter 계열인 Pretendard 와 숫자 비례가 같고 모서리만
부드럽다.

## 결정

- 텍스트가 숫자만으로 되어 있고 한국어와 섞이지 않는, 숫자가 대표가 되는 자리에는 Allo 를 쓴다. 숫자 옆에
  한국어 단위가 붙는 글(`6,874회`)은 Pretendard 그대로다.
- 둥글기 100, 굵기 700, 광학 크기 32 로 고정하고, 자간은 -0.04em 이다. 토큰은 `fonts.numeric`,
  `letterSpacings.numeric`, 글자 스타일은 `numeric.display` 다.
- `allo-font` 를 npm 에서 받고, `bun run gen` 이 숫자와 `,.-+%` 만 남긴 woff2 를 만들어 CSS 에 data URI 로
  넣는다(`src/shared/styles/numeric-font.gen.css`, 5KB 남짓). 생성물이라 커밋하지 않는다.

## 결과

- 원본 가변 글꼴(950KB)을 싣지 않는다. 숫자 말고 다른 글자를 Allo 로 쓰려면 생성 스크립트의 글자 목록을
  먼저 넓힌다.
