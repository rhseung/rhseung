# 0009. 날짜는 Temporal

- 상태: 확정
- 날짜: 2026-11-28

## 맥락

지금은 dayjs 를 쓴다. 사용자는 dayjs 를 좋아하지 않고, Python `datetime` 처럼 클래스마다 개념 하나를
맡는 API 를 좋아한다. Temporal 은 `PlainDate`, `PlainTime`, `PlainDateTime`, `ZonedDateTime`,
`Duration`, `Instant` 로 같은 구성을 갖는다. Safari 안정판에는 아직 Temporal 이 없다.

## 결정

- dayjs 를 **Temporal** 로 바꾼다.
- `temporal-polyfill` 의 **class API** 를 쓴다. 표준 Temporal 과 같은 모양이다.
- `shared/lib/temporal` 한 곳에서만 `import { Temporal } from "temporal-polyfill"` 하고, 다른
  코드는 그 파일을 거친다. 이 entry 는 브라우저에 Temporal 이 있으면 그것을 쓴다.
- 날짜 표기는 `toLocaleString` 과 `Intl` 에 맡긴다. 언어마다 표기가 다른 이 사이트에 맞는다.

## 결과

- Safari 가 Temporal 을 지원하면 그 파일 한 줄만 고친다.
- 날짜는 대부분 빌드 때 포맷돼서 브라우저로 가는 날짜 코드는 적다.

뺀 대안:

- `temporal-polyfill/global`: app entry 에서 불러야 해서 모든 페이지가 19.2kB(min+gzip)를 받는다.
- 함수형 API(`temporal-polyfill/fns/*`)와 `temporal-polyfill-codemod`: 크기는 줄지만 class 로 개념을
  나누는 장점을 버린다. 함수형 API 를 쓰지 않으니 codemod 도 필요 없다.

## 확인한 것 (2026-12-16)

- Vitest 는 따로 설정하지 않아도 돈다.
- Bun 1.4 에는 Temporal 이 기본으로 있고 Node 24 에는 없다. 이 entry 가 둘 다 처리한다.
- 다른 곳에서 `temporal-polyfill` 을 import 하면 lint 오류다 (`no-restricted-imports`).
