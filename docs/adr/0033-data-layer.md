# 0033. 데이터: Drizzle 1.0 RC, D1, 빌드 때 SQLite 스냅샷

- 상태: 확정. 0004 의 일부를 바꾼다. `state` 는 0034 가 `wip` 으로 바꿨다
- 날짜: 2026-12-16

## 맥락

0004 가 콘텐츠를 D1 에 두고 빌드가 SQLite 로 읽기로 정했다. 실제로 붙여 보니 몇 가지가 0004 와 다르다.

- Vite+ 는 Node 24 위에서 돈다. `bun:sqlite` 는 쓸 수 없다.
- `cf` 에는 D1 을 SQL 로 내보내는 명령이 없다. REST `/export` 는 따로 API token 이 필요하다.
- Drizzle 1.0 은 아직 RC 다. 마이그레이션을 `drizzle/<시각>_<이름>/migration.sql` 폴더로 만든다.

## 결정

- `drizzle-orm`, `drizzle-kit` 은 `1.0.0-rc.6` 으로 고정한다. 테이블은 `snakeCase.table` 로 만든다.
- 스키마는 `src/shared/db/schema.ts` 하나다. 두 언어 문구는 `{ ko, en }` JSON 열에 둔다. 연월은
  `'2026'`, `'2026-08'` 문자열로 두고 `{ year, month? }` 로 읽는다. 시각은 epoch 밀리초 정수로 두고
  `Temporal.Instant` 로 읽는다(0009).
- 모든 항목에 `state`(`draft`, `wip`, `published`)가 있다. 공개 query 는 `published` 만 읽는다.
- query 는 `Database`(`SQLiteAsyncDatabase<'async' | 'sync'>`)를 인자로 받는다. Worker 는 D1 binding
  (`openD1`), 빌드와 테스트는 `node:sqlite`(`openSnapshot`, `openMemory`)를 넘긴다.
- 데이터베이스는 `rhseung`(운영)과 `rhseung-staging` 둘이다. `cloudflare.config.ts` 가 mode 마다 `DB`
  binding 을 고른다.
- 마이그레이션은 `bun run db:migrate <database-id>` 로 적용한다. `cf d1 migrations apply` 에 Drizzle
  폴더 구조를 `--pattern` 으로 알려 준다. 적용 기록은 `d1_migrations` 표에 남는다.
- 빌드 스냅샷은 `bun run db:snapshot` 이다. 로컬 마이그레이션으로 빈 SQLite 파일을 만들고, 표마다
  `cf d1 query` 로 행을 읽어 채운다. 결과는 `.cloudflare/content.sqlite` 이고 커밋하지 않는다.
- 글을 파일로 고칠 때는 `bun run post` 를 쓴다. `pull` 이 `.cloudflare/posts/<slug>/` 에 글을 내려받고, `diff` 와
  `preview` 로 확인한 뒤 `push` 가 D1 에 저장한다. `pull` 뒤에 다른 곳에서 저장된 글에는 쓰지 않는다.
- 옛 사이트 콘텐츠(프로토타입 `content.json` 과 글 Markdown)는 2026-12-16 에 한 번 가져왔다. 이후의
  원본은 D1 이다. 예시 연구 항목은 가져오지 않았다.
- Worker binding 은 ADR 0001 의 허용 목록을 테스트(`cloudflare.config.test.ts`)가 확인한다.

## 결과

- 공개 페이지는 여전히 DB 를 읽지 않는다. 화면 단계(3)에서 스냅샷을 빌드 입력으로 쓴다.
- Workers Builds 에서 스냅샷을 만들려면 `cf` 가 D1 을 읽을 수 있는 token 이 필요하다. 전환 단계(6)에서
  build token 에 D1 읽기 권한을 준다.
- zod 연동은 Drizzle 본체에 없다. admin 단계(4)에서 입력 검증을 정한다.
