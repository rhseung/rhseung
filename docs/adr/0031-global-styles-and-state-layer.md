# 0031. 전역 스타일과 상태 막

- 상태: 확정
- 날짜: 2026-12-16

## 맥락

프로토타입에서 고친 것 가운데 코드만 봐서는 이유가 드러나지 않는 것들을 적는다. 코드에는 주석을 두지 않는다.

## 결정

- `html` 에 `scrollbar-gutter: stable` 을 건다. 스크롤바가 있는 페이지와 없는 페이지 사이에서 가운데 정렬이
  밀려 헤더가 움직였다.
- `html` 에 `word-break: keep-all`, `overflow-wrap: break-word` 를 건다. 한국어는 어절 단위로만 줄을 바꾸고,
  한 단어가 줄보다 길 때만 그 안에서 끊는다.
- hover 와 눌림은 Panda utility `stateLayer` 로 칠한다. `::before` 에 글자색(`currentColor`)을 깔고 투명도만
  바꾼다(0015 의 6%, 10%, solid 위 12%, 20%). 배경이 투명, soft, solid 어느 것이든, 영역 색이 무엇이든 같은
  규칙이라 부품마다 hover 색을 적지 않는다.
- 경고 버튼의 채움(`bg.danger.solid`)은 빨강 `solid` 가 아니라 `deep` 이다. 빨강 `solid` 위 흰 글씨는 sRGB 에서
  대비가 4.2 다.
- 섹션 레지스트리의 `label` 은 메시지 함수다(0030). Storybook 은 한 문서 안에서 언어를 바꾸므로 decorator 가
  렌더 전에 `overwriteGetLocale` 로 언어를 덮어쓴다.

## 확인할 것

- sRGB 에서 4.5 에 못 미치는 채움이 더 있다. 분홍 `solid` 위 흰 글씨 4.2, 초록, 하늘, 청록 `deep` 위 흰 글씨
  3.7~4.1. 팔레트의 밝기를 낮출지, `deep` 의 상한(L 0.56)을 낮출지 정한다.
