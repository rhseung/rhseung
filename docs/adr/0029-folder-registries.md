# 0029. 레지스트리는 폴더로 정의하고 타입은 생성한다

- 상태: 확정
- 날짜: 2026-12-16

## 맥락

영역(홈, 프로젝트, 글 등)과 콘텐츠 종류의 이름, 아이콘, 색, 경로를 한 곳에서 정해야 한다. 프로토타입은 이것을
객체 하나에 손으로 적었다. 사용자는 항목을 더할 때 목록을 고치지 않고 폴더를 만들기만 하면 되기를, 그리고
그 결과가 타입으로 안전하기를 원했다.

`import.meta.glob` 으로 모으면 id 가 `string` 이 되어 `SectionId` 같은 유니온을 얻을 수 없다.

## 결정

- 레지스트리 하나는 정의 파일 하나와 항목 파일 여럿이다.
  - 정의: `src/shared/config/registries/<name>.ts` 가 `<Name>Definition` 타입과 `define<Name>` 을 낸다.
  - 항목: `src/pages/<slice>/<name>.ts` 가 `export const <name> = define<Name>({...})` 를 낸다. id 는 slice
    이름이다. 홈 섹션은 `src/pages/home/section.ts` 다.
- 처음에는 `src/shared/config/sections/<id>/index.ts` 로 두었다. 너무 깊고, 섹션의 정보가 그 화면과 떨어져
  있어서 화면 폴더(0020 의 page slice)로 옮겼다.
- `scripts/registries.ts` 가 `src/registries.gen.ts` 하나를 만든다. TanStack Router 의 `routeTree.gen.ts` 와
  같은 방식이다. 생성물은 커밋하지 않고 `gen` 과 Vite 플러그인(빌드 시작, dev 에서 파일 추가와 삭제)이 만든다.
- 생성물은 레지스트리마다 `sections`, `SectionId`(slice 이름 유니온), `sectionIds`(`order` 순)를 낸다. 모든
  정의 타입은 `order: number` 를 가진다.
- 항목이 다른 레지스트리나 라우트를 가리키면 생성된 유니온 타입으로 받는다. 섹션의 `path` 는
  `FileRouteTypes['to']` 라서 없는 라우트를 적으면 타입 오류다.
- 항목은 `pages` 에 있고 목록을 쓰는 메뉴는 `shared/ui` 에 있다. `shared` 가 `pages` 를 import 하지 않도록
  생성물은 `src` 바로 아래(app 계층)에 두고, `routes` 가 읽어 메뉴에 props 로 넘긴다.

## 결과

- 섹션을 더하는 일은 화면 폴더에 `section.ts` 하나를 두는 것이다. 지우면 그 id 를 쓰던 곳이 타입 오류가 된다.
- 생성물은 항목 파일을 직접 import 한다. "slice 밖에서는 `index.ts` 만" 규칙(0020)의 유일한 예외다.
