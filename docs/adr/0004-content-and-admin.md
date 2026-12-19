# 0004. 콘텐츠는 D1, admin 은 같은 앱

- 상태: 확정. DB 코드의 위치는 0020, 빌드가 읽는 방식과 버전은 0033 이 정했다
- 날짜: 2026-11-28

## 맥락

지금 콘텐츠는 저장소 안의 MDX 와 TS 파일이다. 2026-09-30 부터 CMS 로 옮길 계획이었다. 사용자는
Obsidian 을 쓰지 않고, CMS 를 별도 앱이 아니라 같은 앱의 admin 으로 생각한다.

## 결정

**저장과 접근**

- 데이터는 **D1** 에 둔다. ORM 은 **Drizzle v1** 이다. 아직 RC 라 정확한 버전으로 고정한다.
- schema 하나에서 TS 타입, zod schema, SQL migration 이 나온다. 같은 migration 을 production D1 과
  Preview D1 에 적용한다.
- D1 에는 일반 transaction 이 없어서, 같이 성공해야 하는 쓰기는 `db.batch([...])` 로 묶는다.
- DB 접근은 feature 의 `server/` 폴더에서만 한다.

**admin**

- `/admin` 은 경로 기반 self-hosted Access 앱(`rhseung admin`)이 막는다. 대상은 apex 와 www 의
  `/admin`, `/api/admin` 이다. staging 은 호스트 전체를 막는 `rhseung staging` 앱 아래에 있다.
- worker 는 `Cf-Access-Jwt-Assertion` 이나 `CF_Authorization` 쿠키를 검증한다. server function 은
  `/_serverFn` 으로 가서 Access 경로 밖이므로 이 검증이 유일한 문이다. 앱별 AUD 는
  `cloudflare.config.ts` 의 `accessAudiences` 에 있다.
- 쓰기 API 는 `/admin/api/*` 아래에만 둔다. 공개 server function 은 읽기만 한다.
- 글은 revision 을 남긴다. 10분 안의 저장은 마지막 revision 을 덮어쓰고, 글마다 최근 100개만 둔다. 노트 사이 링크는 `[[slug]]` 로 쓴다.

**발행**

- 상태는 `draft`, `wip`, `published` 세 가지다. 지금의 빌드 타임 WIP gate 를 데이터 상태로 바꾼다.
- 발행은 admin 첫 화면의 배포 버튼으로 한다. 버튼이 Workers Builds deploy hook(`DEPLOY_HOOK`
  secret)을 부른다. 저장할 때마다 빌드하지 않는 것은 자동 저장이 800ms 마다 일어나서다.
- 버튼 옆 숫자는 마지막 빌드 뒤에 고친 항목 수다. 빌드 시각은 `virtual:content` 의 `builtAt` 이다.
  지운 항목은 세지 않는다.
- Workers Builds 안의 빌드(`WORKERS_CI=1`)는 첫 단계에서 그 mode 의 D1 을 SQLite 파일로
  내보내고, Drizzle 의 `bun:sqlite` driver 로 읽는다. 빌드 토큰에 D1 읽기 권한이 있어야 한다. Worker 는 같은 schema 와 query 를 D1 binding 으로 쓴다. query 코드를 admin 과 빌드가
  나눠 쓴다.

**미디어**

- 원본은 KV 에 둔다 (0001). 빌드가 가져가 sharp 로 변환해 정적 자산으로 낸다.

## 결과

- `docs/deploy.md` 의 "쓰지 않기로 한 제품" 표에서 D1 을 뺀 이유는 이 결정으로 더 이상 맞지 않는다.
  재작성 때 그 표를 다시 쓴다.
- 공개 페이지 요청은 DB 를 읽지 않는다. DB 를 읽는 것은 admin 요청과 빌드뿐이다.
- 빌드 때 내보내기는 D1 읽기 한도(하루 500만 행)를 쓰지만 이 규모에서는 닿지 않는다.

뺀 대안: Payload, Obsidian, 저장소의 MDX 유지, 별도 백엔드 앱.

## 확인할 것

- 정식 Drizzle 1.0 이 나왔는지. v1 에서 zod 연동이 본체에 들어왔는지.
- D1 을 SQLite 파일로 내보내는 cf 명령과 Workers Builds 안에서의 인증.
