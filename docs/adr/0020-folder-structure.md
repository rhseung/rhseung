# 0020. 폴더는 Feature-Sliced Design 2.1 을 줄여서 쓴다

- 상태: 확정
- 날짜: 2026-11-29

## 맥락

지금 사이트는 feature-first slice 다 (`AGENTS.md` 3절). `model`, `lib`, `components`, `view`, `hooks`,
`paths.ts` 중 여럿은 Astro 때문에 생겼다. `paths.ts` 는 `astro:content` 가 story 와 vitest 를 깨뜨려서,
`view/` 는 `.astro` 가 프레임워크 컴포넌트를 중첩하지 못해서 생겼다. 재작성에서는 그 이유가 사라진다.

2026-11-28~29 에 구조를 여러 번 짰다. domain 과 surface 로 나누기, 파일 접미사로 실행 환경 표시하기,
`routes/` 안에 `-components/` 두기를 차례로 버렸다. 원칙만으로 이름과 경계를 지어내다 보니 DB 가 두
폴더에 걸치는 식으로 관심사가 흩어졌다. 그래서 알려진 구조를 기준으로 삼기로 했고, 사용자가 전에
쓰던 feature 기반 DDD 와 MVVM 이 아닌 것을 시도해 보기로 했다.

Feature-Sliced Design 2.1 문서(feature-sliced/documentation, 2026-11-25 커밋)에서 이 결정에 쓴 것:

- 레이어는 `app`, `pages`, `widgets`, `features`, `entities`, `shared` 이고 필요한 것만 둔다. 대부분은
  `shared`, `pages`, `app` 이 있다.
- 2.1 은 "pages first" 다. 화면 코드는 page 에 두고, 두 곳 이상이 쓸 때 아래로 내린다.
- CRUD 와 데이터 정의는 `entities` 가 아니라 `shared/api` 에 둔다. `entities` 가 없어도 괜찮다.
- Next.js 가이드는 라우팅 폴더를 FSD 레이어 밖에 두고, DB query 는 `shared/db` 에, 서버 전용
  public API 는 `index.server.ts` 에 둔다.
- segment 이름은 목적으로 짓는다. `components`, `hooks`, `types`, `utils` 는 쓰지 않는다.
- 테스트, story, TanStack Router 에 대한 지침은 없다.

## 결정

### 전체

```
src/
├── routes/                       # URL 레지스트리. 파일 하나가 URL 하나
│   ├── __root.tsx
│   ├── _site.tsx                 # 공개 레이아웃 연결
│   ├── _site/
│   │   ├── index.tsx
│   │   ├── projects.index.tsx
│   │   ├── projects.$slug.tsx
│   │   ├── notes.index.tsx
│   │   ├── notes.$slug.tsx
│   │   ├── career.tsx
│   │   └── resume.tsx
│   ├── admin.tsx                 # admin 레이아웃 연결, Access JWT 확인
│   ├── admin/…                   # 화면과 /admin/api/* 쓰기 API (0004)
│   ├── rss[.]xml.ts
│   └── sitemap[.]xml.ts
├── router.tsx
├── start.ts
├── server.ts                     # Worker 진입점: fetch + scheduled
├── pages/                        # 화면. slice 하나가 화면 하나
│   ├── home/
│   ├── career/
│   ├── resume/
│   ├── project/                  # slice group: list/, detail/
│   ├── note/                     # slice group: list/, detail/
│   └── admin/                    # slice group: notes/, note-editor/, projects/ …
└── shared/
    ├── ui/                       # 항목마다 index
    │   ├── button/ …             # Base UI 위 primitive
    │   ├── site-shell/           # dock 과 공개 레이아웃
    │   ├── admin-shell/
    │   ├── markdown/             # Markdown → React. 공개 화면과 admin 미리보기 (0005)
    │   ├── markdown-editor/      # CodeMirror. [[slug]] 후보는 props 로 받는다
    │   └── theme-toggle/ …
    ├── db/                       # Drizzle 테이블, query, D1 연결. index.server.ts
    ├── api/                      # 여러 화면이 쓰는 server function, auth, csrf
    ├── lib/                      # 항목마다 index: temporal, url, seo, wikilink
    ├── i18n/                     # Paraglide
    ├── config/                   # env, 메뉴 목록 같은 사이트 값
    └── styles/                   # Panda config 조각 (0018)
build/                            # Bun 빌드 단계: resume-pdf, og, media, search, db(sqlite)
e2e/
messages/  drizzle/  scripts/  .storybook/
```

### 각 자리

- **`routes/`**: FSD 의 `app` 레이어 역할이다. 따로 `app/` 폴더를 두지 않는다. 진입점은 TanStack Start
  가 기대하는 `src/` 바로 아래에 두고, 전역 스타일은 `shared/styles` 에, 레이아웃 UI 는 `shared/ui` 에
  둔다. 라우트 파일은 `loader`, `head`, 그리고 `pages` 의 화면 하나를 연결만 한다.
- **`pages/<slice>/`**: 그 화면에서만 쓰는 것을 전부 갖는다. segment 는 필요할 때만 만든다.
  - `ui/`: 페이지 컴포넌트와 그 페이지 전용 부품
  - `model/`: 그 페이지 전용 로직 (프로젝트 목록의 카테고리 탭과 연도별 묶음, 편집 중 상태)
  - `api/`: 그 페이지만 쓰는 server function
  - `section.ts`: 그 화면이 메뉴에 나오는 섹션이면 이름, 아이콘, 색, 경로를 낸다 (0029)
- **`shared/`**: 비즈니스 화면을 모르는 기반이다. segment 끼리는 서로 import 할 수 있다.
  - `db/` 에 DB 의 모든 것(테이블, query, mutation, 연결)이 있다. query 는 `db` 를 인자로 받아서
    Worker 는 D1 을, `build/` 는 SQLite 를 넘긴다.
  - `api/` 는 두 화면 이상이 쓰는 server function 이다. `getNote` 는 공개 화면과 admin 이 같이 쓴다.

### 열지 않은 레이어

`features`, `entities`, `widgets` 는 두지 않는다. FSD 의 정의대로 필요해질 때 연다.

- `features`: 같은 상호작용을 두 페이지 이상이 쓸 때. 테마 토글, 언어 전환, 검색 창은 레이아웃 한
  곳에서만 쓰고 비즈니스 규칙이 없어서 `shared/ui` 다.
- `entities`: 같은 개념의 UI 나 규칙을 두 페이지 이상이 쓸 때. 예를 들어 `NoteCard` 를 홈과 노트
  목록이 같이 쓰게 되면 `entities/note` 를 연다. 데이터와 CRUD 는 그때도 `shared` 에 둔다.
- `widgets`: 저장소의 최신 문서가 쓰지 말라고 권한다.

### 규칙

Steiger 는 쓰지 않는다. FSD 를 그대로 쓰지 않으므로, 규칙은 Oxlint 와 Oxfmt 로 직접 건다.

- import 방향은 `routes` → `pages` → `shared` 한 줄이다. `pages` 의 slice 끼리는 import 하지 않는다.
  `src` 는 `build/` 를 import 하지 않는다.
- slice 밖에서는 public API(`index.ts`)만 import 한다. slice 안에서는 상대 경로, 밖에서는 `@/` 를 쓴다.
- `shared/ui` 와 `shared/lib` 는 항목마다 public API 가 있다. `@/shared/ui` 같은 묶음 배럴은 없다.
- 서버 전용 코드는 `*.server.ts` 이고 public API 는 `index.server.ts` 다. `index.ts` 는 서버 코드를
  내보내지 않는다.
- segment 이름은 `ui`, `model`, `api`, `lib`, `config` 이고, `shared` 에서만 `db`, `i18n`, `styles` 를
  더 쓴다. 이 밖의 이름은 이 ADR 을 고쳐서 더한다.
- `routes/` 에는 라우트 파일만 둔다. 라우트 파일은 `Route` 만 export 하고 컴포넌트를 정의하지 않는다.
- `export *`, default export, `import { X as Y }` 는 쓰지 않는다 (지금 규칙과 같다).

### 테스트와 story

- unit test 는 대상 파일 옆에 `*.test.ts` 로 둔다. 폴더가 커지면 테스트를 빼지 않고 segment 를 나눈다.
- e2e 는 `e2e/` 에 둔다. 사용자 여정 하나에 spec 하나다 (지금과 같다).
- story 는 컴포넌트 옆에 둔다. 페이지 단위 조립은 e2e 가 본다.

### 생성물

편집하지도 커밋하지도 않는다: `src/routeTree.gen.ts`, `src/registries.gen.ts`, `src/shared/i18n/paraglide/`, `styled-system/`,
`worker-configuration.d.ts`, 빌드가 만든 PDF, OG, 미디어, 검색 색인.

`drizzle/` 의 migration 은 생성되지만 커밋한다. production D1 에 적용되는 SQL 이라 리뷰가 필요하다.

## 결과

- `src/content/`, `src/pages/`(Astro), `src/layouts/`, `worker/`, `features/`, `paths.ts`, `view/` 가
  사라진다. `pages/` 라는 이름은 남지만 뜻이 FSD 의 page slice 로 바뀐다.
- 레이어가 `pages` 와 `shared` 둘이라 처음에는 거의 평평하다. 콘텐츠 필드 하나를 고치면
  `shared/db` 의 테이블에서 타입 에러가 page 와 `build/` 로 퍼진다.
- 0004 의 "DB 접근은 feature 의 `server/` 폴더에서만" 은 `shared/db` 로 바뀐다.
- `AGENTS.md` 3절, `docs/registries.md`, `/new-feature` 스캐폴드를 다시 쓴다.

## 확인할 것

- Oxlint 로 위 규칙을 걸 수 있는지. 내장 `no-restricted-imports` 패턴으로 되는 것과 JS 플러그인
  (alpha, 0018 에서 Panda 용으로 이미 씀)으로 직접 짜야 하는 것을 나눈다.
- `importProtection` 으로 `*.server.ts` 와 `build/` 전용 패키지(`takumi-*`, `sharp`, `bun:sqlite`)를
  막을 수 있는지. `@/…` path alias 와 같이 동작하는지 (TanStack/router#6770).
- `_site.tsx` pathless 레이아웃과 Paraglide URL rewrite, prerender 가 같이 도는지.
- `src/server.ts` 에서 Start 의 fetch 와 `scheduled` 를 한 Worker 로 내보낼 수 있는지.
- 빌드가 production D1 을 읽는 방법. `wrangler d1 export` 로 받은 SQLite 와 remote binding 중 고른다.
