# 0017. 재작성에서는 Panda CSS 를 쓰지 않는다

- 상태: 대체됨: 0018
- 날짜: 2026-11-28

## 맥락

지금 사이트는 Panda CSS 로 스타일을 쓴다 (`panda.config.ts`, `styled-system/`, `panda-here` skill).
0007 은 재작성에서 Panda 2 로 올리자고 제안했다. 사용자는 이번 재작성에서는 Panda 를 쓰지 않기로 했다.

## 결정

- 재작성 저장소에 Panda 를 들이지 않는다. 0007 의 "스타일은 Panda 2" 를 바꾼다.
- 대신 쓸 방식은 사용자가 정한다. 정하면 이 ADR 을 대체하는 새 ADR 을 쓴다.

## 결과

- 0015 의 디자인 토큰(무채색, 원색 9 개와 역할 5 개, 모션)은 Panda 와 상관없이 CSS custom property 로
  쓸 수 있다.
- 0015 의 "Panda 2 semantic token 으로 역할 5 개를 표현하는 방식" 은 확인할 필요가 없어진다.
- 지금 저장소의 Panda 규칙과 `panda-here` skill 은 그대로 둔다.

## 고를 때 볼 것

- 0016 의 이력서 PDF 와 0014 의 OG 이미지는 Takumi 로 그린다. Takumi 는 CSS 문자열, `@layer`, `var()`,
  그리고 컴파일된 Tailwind v4 CSS 를 받는다. 화면과 PDF, OG 이미지가 같은 스타일을 얼마나 나눠 쓸 수
  있는지가 비교 기준 중 하나다.
- 디자인 토큰이 oklch 와 `color-mix()` 를 쓴다 (0015).
