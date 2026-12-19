# 0011. 폰트는 npm 에서

- 상태: 확정 (재작성 때 적용). 고정폭 글꼴은 0027 이 대체
- 날짜: 2026-11-28

## 맥락

지금은 Pretendard GOV 가변 다이나믹 서브셋(woff2 120 개, 5.6MB)을 `public/fonts/` 에 커밋해 두고,
유료 폰트 MonoLisa 는 빌드가 R2 에서 받아 온다. 사용자는 폰트 파일을 저장소가 직접 들고 있지 않은
방식을 원한다.

## 결정

- MonoLisa 를 버리고 **Geist Mono** (OFL)로 간다. `@fontsource-variable/geist-mono` 를 쓴다.
- Pretendard GOV 는 `pretendard-gov@1.3.9` 를 `-E` 로 고정하고, 가변 다이나믹 서브셋 CSS 를 import
  한다. Vite 가 woff2 를 hash 붙은 파일로 내보낸다.
- `public/fonts/pretendard-gov/` 와 생성물 `src/fonts.css` 를 없앤다.

## 결과

- 빌드가 R2 에서 폰트를 받는 단계가 사라진다. 0001 의 R2 제거를 막던 이유 하나가 없어진다.
- `pretendard-gov` tarball 은 153MB 다. CI 는 `~/.bun/install/cache` 를 캐시하고, Workers Builds 는
  build caching(7 일 보존)을 켠다.
