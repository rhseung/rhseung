# 0010. 아이콘은 Keyline, Iconify 로

- 상태: 확정
- 날짜: 2026-11-28

## 맥락

지금은 heroicons(주력), phosphor(GitHub, X 로고만), simple-icons(기술 로고 데이터) 세 패키지를
각자의 방식으로 쓴다. 사용자는 UI 아이콘을 한 세트로 정하고 싶어 했고, 조건은 셋이다.

- line 과 fill 두 가지가 많은 아이콘에 있다.
- 무료이고 출처 표시가 필요 없다.
- 아주 메이저하진 않아도 충분히 쓰이고 관리된다.

## 결정

- UI 아이콘은 **Keyline** (MIT, 2,380 개, stroke, fill, two-tone, duotone, rounded 와 sharp).
- 공식 `@keyline-icons/react` 대신 **unplugin-icons 와 `@iconify-json/keyline-icons`** 로 쓴다.
- 로고(GitHub, X, 기술 스택)는 전부 `@iconify-json/simple-icons` 로 쓴다.
- 쓰는 방식은 하나다: `~icons/keyline-icons/home`, `~icons/keyline-icons/home-fill`,
  `~icons/simple-icons/github`.
- admin 에서 고른 아이콘은 D1 에 `"simple-icons:python"` 같은 문자열로 저장하고, 빌드 때
  `@iconify/utils` 로 SVG 로 그린다. 브랜드 색은 Iconify 데이터에 없을 수 있어서 같이 저장한다.
- 두 패키지 모두 `-E` 로 정확한 버전에 고정한다. Keyline 은 2026-08 에 생겼고 공식 패키지가 3달 동안
  36 번 배포됐다(11-24 에 3.0). 이름이 바뀔 수 있다.

## 결과

- 빌드 때 SVG 로 인라인돼서 런타임 비용이 없다.
- Iconify 쪽 Keyline 은 공식보다 약 200 개 적다. 며칠 간격으로 따라온다.
- 굵기는 기본 2px 이고, 바꿀 때는 CSS `stroke-width` 로 덮는다.
- fill 의 약 28% 는 채울 면이 없어서 stroke 와 같은 그림이다(menu, x, 화살표, link, check 등).
  활성 상태를 fill 로 보여 줄 자리에는 채울 면이 있는 아이콘을 쓴다.
- 이름이 Lucide 와 많이 겹친다(기본 이름 2,183 개 중 1,104 개). Lucide 예제의 이름을 거의 그대로 쓴다.
- MIT 라 화면에 출처를 띄울 의무는 없다. 빌드 결과에 `THIRD_PARTY_LICENSES.txt` 를 둔다.

뺀 대안:

| 세트       | 뺀 이유                                                               |
| ---------- | --------------------------------------------------------------------- |
| Solar      | 사용자가 가장 좋아했지만 CC BY 4.0 이라 출처를 표시해야 한다          |
| MingCute   | 실사용 비교 페이지에서 사용자가 Keyline 을 골랐다                     |
| Reicon     | README 에 Solar(CC BY) 요소로 만들었다고 적혀 있어 출처 의무가 남는다 |
| Phosphor   | 조건은 맞았지만 사용자가 생김새를 보고 Solar, Keyline 쪽을 골랐다     |
| Lucide     | fill 이 없다                                                          |
| Hugeicons  | 무료판에는 fill 이 없다                                               |
| Tabler     | fill 이 일부 아이콘에만 있다                                          |
| Remix Icon | 2026-01 부터 자체 라이선스다. 조건은 맞지만 이미 메이저에 가깝다      |
