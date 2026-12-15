# 0024. 모든 모서리는 squircle

- 상태: 확정
- 날짜: 2026-12-16

## 결정

- 모든 컴포넌트의 모서리는 squircle 이다. CSS `corner-shape: squircle` 로 그린다.
- 지원하지 않는 브라우저는 `border-radius` 의 둥근 모서리로 둔다. clip-path 나 mask 로 흉내 내지 않는다.
  테두리, 그림자, focus ring 이 그대로 살기 때문이다.
- squircle 은 같은 반지름에서 덜 둥글어 보인다. radius 토큰과 안쪽 반지름 규칙을 squircle 기준으로 잡는다.
- 프로필 README 의 SVG (0025) 는 squircle 경로를 직접 그린다.
