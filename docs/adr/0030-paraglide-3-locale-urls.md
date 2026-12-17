# 0030. Paraglide 3 으로 쓰고 두 언어 모두 주소에 접두사를 붙인다

- 상태: 확정. 주소 접두사는 0036 이 대체했다
- 날짜: 2026-12-16

## 맥락

0008 은 Paraglide JS 2 를 정했다. 그 뒤 3.0(2026-11-03)이 나왔고, 3 은 `project.inlang/paraglide.config.ts`
하나를 CLI 와 Vite 플러그인이 같이 읽는다. 생성물 경로와 언어 전략을 두 곳에 따로 적지 않아도 된다.

옛 사이트는 `/ko/...`, `/en/...` 로 두 언어 모두 접두사가 있고, `/` 는 `Accept-Language` 로 리다이렉트한다.
GitHub 프로필과 이력서 같은 바깥에 이 주소들이 퍼져 있다.

## 결정

- `@inlang/paraglide-js` 3 을 쓴다. 설정은 `project.inlang/paraglide.config.ts` 한 곳이다.
- 기준 언어는 `ko`, 언어는 `ko`, `en` 이다. 메시지는 `messages/{locale}.json` 이다.
- 두 언어 모두 접두사를 붙인다. 접두사가 없는 주소는 쿠키, 브라우저 언어, 기준 언어 순으로 정해 307 로 보낸다.
- 라우트 파일은 접두사 없는 주소로 둔다. 라우터의 `rewrite` 가 들어올 때 접두사를 떼고 나갈 때 붙인다.
  그래서 `FileRouteTypes['to']` 는 `/projects` 처럼 언어가 없는 주소다.
- 서버 진입점은 `src/server.ts` 이고, 요청마다 `paraglideMiddleware` 를 거친다.
- 생성물은 `src/shared/i18n/paraglide/` 이고 커밋하지 않는다. 바깥은 `@/shared/i18n` 배럴만 쓴다.
- `paraglide/no-dynamic-message-access` lint 를 켠다. `m[key]()` 처럼 고르면 모든 메시지가 번들에 들어간다.
- 레지스트리의 이름 같은 문구는 문자열이 아니라 메시지 함수(`m.section_home`)로 받는다. 모듈 최상위에서
  문자열로 만들면 처음 요청의 언어로 굳는다.

## 결과

- 옛 주소가 그대로 열린다.
- `/admin`, `/rss.xml` 같은 언어 없는 경로는 그 경로를 만들 때 `routeStrategies` 의 `exclude` 로 뺀다.
- inlang 플러그인은 jsDelivr 에서 받는다. 버전을 고정했고, 받은 것은 `project.inlang/cache` 에 남는다.
