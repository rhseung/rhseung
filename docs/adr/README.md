# 재작성 결정 기록 (ADR)

rhseung.me 를 다시 지으면서 내린 결정을 하나씩 적는다. 재작성은 `staging` 브랜치에서 한다 (0022).

**0001 이 다른 모든 결정보다 앞선다.** 어떤 결정이 과금 가능성을 만들면 그 결정을 바꾼다.

## 상태

| 상태   | 뜻                                                                  |
| ------ | ------------------------------------------------------------------- |
| 확정   | 사용자가 정했다                                                     |
| 제안   | 방향은 잡았지만 사용자가 확정하지 않았거나 spike 에서 확인해야 한다 |
| 대체됨 | 뒤의 ADR 이 바꿨다. 지우지 않고 무엇이 바꿨는지 적는다              |

결정이 바뀌면 원래 파일을 고치지 않고 새 ADR 을 쓴다. 원래 파일에는 상태만 `대체됨: NNNN` 으로
바꾼다.

## 목록

| 번호                                          | 제목                                  | 상태                    |
| --------------------------------------------- | ------------------------------------- | ----------------------- |
| [0001](0001-zero-billing-by-mechanism.md)     | 과금 0원을 장치로 막는다              | 확정 (최우선)           |
| [0002](0002-framework-and-rendering.md)       | TanStack Start, 기본 CSR              | 제안                    |
| [0003](0003-single-domain.md)                 | 도메인은 하나만 쓴다                  | 확정                    |
| [0004](0004-content-and-admin.md)             | 콘텐츠는 D1, admin 은 같은 앱         | 제안                    |
| [0005](0005-admin-editor.md)                  | admin 에디터는 Markdown 원문 편집     | 대체됨: 0038            |
| [0006](0006-previews-instead-of-staging.md)   | staging 대신 Worker Previews          | 제안, 시점은 0022       |
| [0007](0007-toolchain.md)                     | Vite+, Oxlint, TypeScript 7           | TS 7 확정, lint 는 0023 |
| [0008](0008-i18n-paraglide.md)                | i18n 은 Paraglide JS 2                | 확정, 3 과 주소는 0030  |
| [0009](0009-dates-temporal.md)                | 날짜는 Temporal                       | 확정                    |
| [0010](0010-icons-keyline-via-iconify.md)     | 아이콘은 Keyline, Iconify 로          | 확정                    |
| [0011](0011-fonts-from-npm.md)                | 폰트는 npm 에서                       | 확정, 고정폭은 0027     |
| [0012](0012-stories-csf-factories.md)         | story 는 CSF Factories                | 확정                    |
| [0013](0013-ai-crawler-blocking.md)           | AI 학습 crawler 차단                  | 확정                    |
| [0014](0014-other-libraries.md)               | 그 밖의 라이브러리                    | 제안                    |
| [0015](0015-design-system.md)                 | 무채색 크롬에 원색 강조               | 원칙 확정, 값은 제안    |
| [0016](0016-resume-pdf-takumi.md)             | 이력서 PDF 는 빌드 때 Takumi 로       | 확정                    |
| [0017](0017-no-panda.md)                      | 재작성에서 Panda 를 쓰지 않는다       | 대체됨: 0018            |
| [0018](0018-styling-panda-2.md)               | 스타일은 Panda 2, 값은 config 에      | 확정                    |
| [0019](0019-site-content-scope.md)            | 사이트는 소개와 기록                  | 확정                    |
| [0020](0020-folder-structure.md)              | 폴더는 FSD 2.1 을 줄여서              | 확정                    |
| [0021](0021-show-research-and-posts.md)       | 연구와 글도 공개한다                  | 확정                    |
| [0022](0022-staging-as-rewrite-branch.md)     | 재작성 동안 staging 이 통합 브랜치    | 확정                    |
| [0023](0023-repository-tooling.md)            | Bun, cloudflare/oxlint-config         | lint 확정, 나머지 제안  |
| [0024](0024-squircle-corners.md)              | 모든 모서리는 squircle                | 확정                    |
| [0025](0025-profile-readme.md)                | 프로필 README 는 사이트 컴포넌트로    | 대체됨: 0040            |
| [0026](0026-no-note-graph.md)                 | 노트 그래프는 넣지 않는다             | 확정                    |
| [0027](0027-paper-mono-and-blocking-fonts.md) | 고정폭은 Paper Mono, 글꼴은 block     | 확정                    |
| [0028](0028-section-scheme.md)                | 영역 색은 data-scheme, 기본은 무채색  | 확정                    |
| [0029](0029-folder-registries.md)             | 레지스트리는 폴더로, 타입은 생성      | 확정                    |
| [0030](0030-paraglide-3-locale-urls.md)       | Paraglide 3, 두 언어 모두 접두사      | 0036 이 대체            |
| [0031](0031-global-styles-and-state-layer.md) | 전역 스타일과 상태 막                 | 확정                    |
| [0032](0032-site-shell.md)                    | 사이트 껍데기: 메뉴, 테마, 전환, 검색 | 확정                    |
| [0033](0033-data-layer.md)                    | 데이터: Drizzle RC, D1, SQLite 스냅샷 | 확정                    |
| [0034](0034-project-data-model.md)            | 프로젝트 데이터 모델                  | 확정                    |
| [0035](0035-screens.md)                       | 화면: 본문, 상세 머리, 목록 상태      | 확정, 본문 문법은 0038  |
| [0036](0036-locale-without-url.md)            | 언어는 주소가 아니라 저장된 값으로    | 확정                    |
| [0037](0037-radius-scale.md)                  | 반지름은 요소 높이로 고른다           | 확정                    |
| [0038](0038-tiptap-documents.md)              | 본문은 Tiptap JSON 으로 저장한다      | 확정                    |
| [0039](0039-numeric-display-font.md)          | 숫자만 있는 큰 글자는 Allo            | 확정                    |
| [0040](0040-profile-readme-cards.md)          | 프로필 README 는 통계 카드 두 장      | 확정                    |

## 형식

```md
# NNNN. 제목

- 상태: 확정 | 제안 | 대체됨: NNNN
- 날짜: YYYY-MM-DD

## 맥락

## 결정

## 결과

## 확인할 것
```

`확인할 것` 은 spike 에서 볼 항목이다. 없으면 뺀다.
