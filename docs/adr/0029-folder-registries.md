# 0029. 레지스트리는 폴더로 정의하고 타입은 생성한다

- 상태: 확정
- 날짜: 2026-12-16

## 맥락

영역(홈, 프로젝트, 글 등)과 콘텐츠 종류의 이름, 아이콘, 색, 경로를 한 곳에서 정해야 한다. 프로토타입은 이것을
객체 하나에 손으로 적었다. 사용자는 항목을 더할 때 목록을 고치지 않고 폴더를 만들기만 하면 되기를, 그리고
그 결과가 타입으로 안전하기를 원했다.

`import.meta.glob` 으로 모으면 id 가 `string` 이 되어 `SectionId` 같은 유니온을 얻을 수 없다.

## 결정

- `registry.ts` 가 있는 폴더가 레지스트리다. 그 아래 `<id>/index.ts` 하나가 항목 하나다.
- `registry.ts` 는 정의 타입(`SectionDefinition`)과 `defineSection` 을 낸다. 항목은 `index.ts` 에서
  `export const section = defineSection({...})` 로 낸다. export 이름은 레지스트리 폴더 이름의 단수형이다.
- `scripts/registries.ts` 가 `registry.gen.ts` 를 만든다. TanStack Router 의 `routeTree.gen.ts` 와 같은
  방식이다. 생성물은 커밋하지 않고 `gen` 과 Vite 플러그인(빌드 시작, dev 에서 폴더 추가와 삭제)이 만든다.
- 생성물은 `sections`, `SectionId`(폴더 이름 유니온), `sectionIds`(`order` 순)를 낸다. 모든 정의 타입은
  `order: number` 를 가진다.
- 항목이 다른 레지스트리나 라우트를 가리키면 생성된 유니온 타입으로 받는다. 영역의 `path` 는
  `FileRouteTypes['to']` 라서 없는 라우트를 적으면 타입 오류다.

## 결과

- 항목을 더하는 일은 폴더 하나를 만드는 것이다. 지우면 그 id 를 쓰던 곳이 타입 오류가 된다.
- 레지스트리 폴더의 `index.ts` 가 배럴이다. 바깥은 배럴만 import 한다.
