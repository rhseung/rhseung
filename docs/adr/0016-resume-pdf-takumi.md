# 0016. 이력서 PDF 는 빌드 때 Takumi 로 만든다

- 상태: 확정
- 날짜: 2026-11-28

## 맥락

지금 이력서 PDF 는 다음 순서로 만들어진다.

1. 배포가 끝난 뒤 `scripts/render-resume.ts` 가 Worker 의 `/api/render-resume` 를 부른다.
2. Worker 가 Browser Rendering 으로 `/{lang}/resume/print/` 를 인쇄한다.
3. 결과를 R2 에 넣고 `/resume-{lang}.pdf` 로 낸다.

여기에는 Browser Rendering binding, PDF 저장소, 렌더 토큰, Access 헤더, 25초 간격 재시도가 필요하다.

2026-11-28 에 `takumi-pdf@0.21.3` 으로 같은 구성의 이력서를 Bun 에서 바로 만들어 봤다.

| 항목        | 지금 (Browser Rendering)                      | Takumi spike                       |
| ----------- | --------------------------------------------- | ---------------------------------- |
| 만드는 곳   | 배포된 Worker                                 | 빌드 때 Bun                        |
| 크기        | 690KB                                         | 191KB                              |
| 렌더 시간   | 재지 않음 (실패하면 25초 간격 재시도)         | 약 1초                             |
| 텍스트 추출 | 글자 사이가 끊긴다 (`ryu@r`, `h`, `seung.me`) | 깨끗하다                           |
| 링크        | 2 개                                          | 5 개 (이메일, GitHub, 사이트 포함) |

spike 에서 확인한 것은 다음과 같다.

- 한국어가 잘 나오고 `word-break: keep-all` 이 동작한다.
- oklch 색, PNG, SVG, WebP 로고가 나온다.
- `break-inside: avoid` 로 항목이 쪽 사이에서 잘리지 않는다.
- Geist Mono 에 없는 글자는 Pretendard GOV 로 넘어간다.
- 기본으로 tagged PDF 이고, 제목으로 책갈피를 만들고, 메타데이터를 넣을 수 있다.

텍스트 추출은 채용 시스템(ATS)이 PDF 를 읽을 때 중요하다.

## 결정

- 이력서 PDF 는 **빌드 때 `takumi-pdf` 로 만들어 정적 자산으로 낸다.** `-E` 로 정확한 버전에 고정한다.
- Worker 에는 PDF 를 만드는 경로를 두지 않는다. 렌더 토큰과 재시도 스크립트도 없앤다.
- **Browser Rendering 을 쓰지 않는다.** 0001 의 binding 허용 목록에서 뺀다.
- 이력서 PDF 를 KV 에 두지 않는다. 0001 의 "이력서 PDF 와 미디어 원본은 KV 에" 중 이력서 부분을 바꾼다.
- `@cloudflare/playwright` 는 들이지 않는다. 0014 의 해당 행을 바꾼다. e2e 는 그대로 Playwright 를 쓴다.
- OG 이미지도 같은 엔진(`takumi-js`)으로 빌드 때 만든다 (0014).
- Takumi 는 Worker 안에서 돌리지 않는다. WASM 이 4.3MB 이고, Free 플랜의 CPU 10ms 안에 렌더가 끝난다는
  보장이 없다.

## 결과

- 화면용 이력서와 PDF 이력서는 같은 데이터를 쓰지만 컴포넌트는 따로다. PDF 쪽은 Takumi 가 읽는 JSX 와
  CSS 로 그린다.
- 폰트는 subset 조각이 아니라 원본 파일이 필요하다. Pretendard GOV 가변 원본은 5.4MB 이고 npm 패키지에
  들어 있다 (0011). Geist Mono 는 `@fontsource-variable/geist-mono` 의 latin 파일을 쓴다.
- 빌드 시간이 언어마다 약 1초 늘어난다. Workers Builds 한도(한 달 3,000 분) 안이다.

## 확인할 것

- footer 의 쪽 번호가 여백을 무시하고 오른쪽 끝에 붙는다. footer 에 여백을 준다.
- 날짜의 en dash(U+2013)가 Geist Mono 에서 하이픈처럼 보인다.
- 영어판.
- 스타일 방식(0017)이 정해지면 화면과 PDF 가 스타일을 얼마나 공유할 수 있는지.
