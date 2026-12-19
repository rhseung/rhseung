# 0002. TanStack Start, 기본 CSR

- 상태: 제안
- 날짜: 2026-11-28

## 맥락

지금 사이트는 Astro 7 SSG 에 React island 다. 콘텐츠를 직접 만든 CMS 로 옮기면 상호작용이 많은
admin 이 같은 앱에 들어온다.

사용자 전제:

- 기본은 CSR 이 좋다. SSR 이나 prerender 는 SEO 때문에만 쓴다.
- Next 와 RSC 는 쓰지 않는다.
- admin 은 별도 앱이 아니라 같은 앱의 route 다.

## 결정

- **TanStack Start** 로 다시 짓는다.
- `defaultSsr: false` 로 기본은 CSR 이다. 콘텐츠 route 만 `ssr: true` 로 두고 빌드 때 prerender 한다.
- Worker 하나가 정적 자산, server route, `scheduled` cron 을 모두 맡는다.
- 모노레포로 만들지 않는다.
- 라우트 타입과 URL 상태는 TanStack Router 의 기능(타입 붙은 경로, zod 로 검증하는 search param)을
  쓴다. `astro-typesafe-routes` 와 `nuqs` 는 빠진다.

## 결과

- SEO 는 테스트로 지킨다. e2e 가 sitemap 의 모든 URL 을 **JS 없이** 받아 head 와 본문을 검사한다.
- URL 은 지금과 똑같이 유지한다.
- Astro 의 "기본은 JS 0" 이 사라진다. prerender 된 페이지도 hydrate 한다. `AGENTS.md` 의 `hooks/`
  규칙(폴더가 있으면 hydration)은 새 구조에 맞게 다시 써야 한다.

뺀 대안:

- Astro 유지: admin 이 Astro 안의 별도 React 앱처럼 되고, 렌더 모델이 둘로 나뉜다.
- Next: RSC 진입 장벽 때문에 사용자가 원하지 않는다.
- Payload: TanStack Start 지원이 4.0 beta 에서 실험 단계다.

## 확인할 것

- 콘텐츠 route prerender 결과를 Workers Static Assets 로 내는 배포 경로.
- prerender 된 페이지의 hydration 비용.
