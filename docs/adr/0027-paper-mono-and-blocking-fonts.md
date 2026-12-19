# 0027. 고정폭은 Paper Mono, 글꼴은 기다렸다 한 번에 그린다

- 상태: 확정
- 날짜: 2026-12-16

## 맥락

0011 은 고정폭 글꼴로 Geist Mono 를 골랐다. 프로토타입에서 Paper Mono 를 나란히 놓고 보니 사용자가
Paper Mono 를 골랐다. 다만 Paper Mono 의 x-height(0.509)가 Pretendard GOV(0.530)보다 낮아 섞어 쓰면 작아 보인다.

Pretendard GOV 는 글자 범위별 조각 120 개로 들어오고 모두 `font-display: swap` 이다. 새로고침하면 처음에는
대체 글꼴로 그려졌다가 조각이 도착할 때마다 그 글자만 바뀌며 줄이 다시 맞춰졌다. 사용자가 이것을 끊김으로 봤다.

## 결정

- 고정폭은 **Paper Mono** (`@fontsource-variable/paper-mono`, 정확한 버전)다. 0011 의 Geist Mono 를 대체한다.
- 모든 요소에 `font-size-adjust: ex-height 0.53` 을 걸어 x-height 를 Pretendard GOV 에 맞춘다. 수식(`math`)은 뺀다.
- 두 글꼴의 `font-display` 를 빌드 때 `block` 으로 바꾼다 (`vite.config.ts` 의 `font-display-block`).
  CSS 안의 `@import` 는 플러그인 transform 을 거치지 않으므로 글꼴 CSS 는 `__root` 에서 `?url` 로 따로 부른다.
- 고정폭은 코드에만 쓴다. UI 글자에는 쓰지 않는다.

## 결과

- 글꼴이 준비될 때까지 글자가 잠깐 보이지 않는다. 한 번 받은 뒤에는 캐시에서 와서 사실상 보이지 않는다.
  첫 방문에 네트워크가 느리면 최대 3 초까지 보이지 않을 수 있다.
- 0016 의 PDF 는 Geist Mono 대신 Paper Mono 원본 파일을 쓴다.
