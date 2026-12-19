# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

류현승 본인과, 링크를 따라 들어온 누구나. 특정 독자(채용 담당자 등)에 맞추지 않는다 (ADR 0019).
본인은 admin 에서 글과 프로젝트를 쓰고 고치는 사람이기도 하다.

## Product Purpose

나를 소개하고, 내가 나를 기록하는 개인 사이트 rhseung.me. 성공은 방문자가 "이 사람이 무엇을 만들고
무엇을 공부하는지" 를 몇 분 안에 알고, 본인이 기록을 꾸준히 쌓는 것이다.

## Positioning

광주과학고를 졸업하고 GIST 에서 EECS 와 AI 를 복수전공하는 개발자의 기록. 교내 서비스(지글, 하우스
퇴사검사, IdP)를 실제 사용자에게 내놓은 프론트엔드 리드이자 UI/UX 디자이너이고, 그래픽스 렌더러와
탁구 로봇처럼 원리부터 구현한 작업도 같이 있다.

## Operating Context

- 공개 화면은 데스크톱과 모바일 브라우저에서 읽힌다. 언어는 한국어와 영어이고 URL 이 정한다.
- 본인은 같은 사이트의 `/admin` 에서 Markdown 원문 편집(CodeMirror)과 미리보기로 쓴다 (ADR 0004, 0005).

## Capabilities and Constraints

- 섹션: 홈, 프로젝트(목록과 상세), 노트, 연구, 글, 이력, 이력서(페이지와 PDF). 연구와 글도 공개한다
  (ADR 0021).
- 기능: 검색(cmdk 창, Pagefind), OG 이미지, 프로젝트 데모 삽입, RSS, 한국어와 영어.
- 넣지 않는 것: colophon, `/now`, `/uses`, 조회수와 좋아요 같은 공개 쓰기, 실시간 위젯 (ADR 0019).
- 과금 0 원이 최우선이다 (ADR 0001). 콘텐츠 라우트만 SSR 로 prerender 하고 나머지는 CSR 이다.

## Brand Commitments

- 디자인 원칙은 ADR 0015: 크롬은 무채색(zinc), 원색은 드물게 진하게. 색을 어디에 쓸지는 본인이 화면마다
  정한다. allo.joshpuckett.me 의 방식을 좋아한다.
- 지금 홈의 구조와 장치를 유지한다: 가운데 한 줄, 진한 제목과 회색 본문, 아래쪽 dock 하나, 손글씨 서명,
  KST 시계, 슬롯처럼 넘어가는 직함, 원형으로 퍼지는 테마 전환.
- 기여 그래프는 muted 회색 단계 그대로다.
- 글꼴은 Pretendard GOV 와 Geist Mono, UI 아이콘은 Keyline, 로고는 simple-icons.

## Evidence on Hand

- 프로젝트 17 개 (`src/content/projects/`). 상세 본문이 있는 것은 rhseung.me 하나다.
- 연구 1 개(`sample-paper`, 예시), 글 2 개(hello-world, mac-settings), 노트는 아직 없다.
- 이력: 수상 5, 학력 2, 경력 2, skills (`src/content/`).
- 실제 수치가 있는 것: 지글 사용자 800 명 이상과 공지 5,000 건 이상, 퇴사검사 일 최대 약 600 명, 렌더러
  가속 96.56 배와 17.54 배, 탁구 로봇 타점 오차 24.5cm 에서 2.9cm. 이 밖의 수치는 지어내지 않는다.

## Product Principles

- 소개보다 기록이 먼저다. 화면은 쌓인 것을 꺼내 보이는 데 쓴다.
- 요소끼리 무게를 다투지 않는다. 강조는 드물게 해서 효과가 있게 한다.
- 본인이 쓰기 편해야 기록이 쌓인다. admin 은 빠르고 정직한 도구다.
