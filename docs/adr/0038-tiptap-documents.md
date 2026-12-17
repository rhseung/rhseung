# 0038. 본문은 Tiptap JSON 으로 저장한다

- 상태: 확정. 0005 를 대체하고, 0035 의 "본문(Markdown)" 중 문법 부분을 대체한다
- 날짜: 2026-12-17

## 맥락

0005 는 Markdown 원문을 CodeMirror 로 편집하기로 했다. 3단계에서 글을 옮겨 보니 Markdown 으로는 표현이
모자랐다. 칸을 합친 표, 왼쪽이나 오른쪽에 붙는 그림, 글자 색, 사이트 컴포넌트를 넣을 때마다 directive
문법을 새로 만들어야 했고, 쓰는 사람이 그 문법을 외워야 했다.

0005 가 Tiptap 을 뺀 이유는 둘이었다. Markdown 과 오가는 변환이 원문을 바꾼다는 것과, 일부 확장이 유료라는
것이다. 원본을 Markdown 이 아니라 Tiptap JSON 으로 두면 변환이 없다. 쓰려는 패키지의 npm license 필드를
2026-12-17 에 확인했고(3.35.2) 모두 MIT 다: `core`, `react`, `pm`, `starter-kit`, `extensions`,
`extension-table`, `extension-text-style`, `extension-highlight`, `extension-text-align`,
`extension-image`, `extension-details`, `extension-list`, `extension-code-block`,
`extension-subscript`, `extension-superscript`, `extension-unique-id`, `extension-file-handler`,
`extension-drag-handle-react`, `static-renderer`.

IDS(`gsainfoteam/ids`)도 같은 구조다. Editor 와 RichText 가 한 Tiptap 스키마를 쓰고, 읽기 화면은 서버에서 그린다.

## 결정

- **원본은 Tiptap JSON 이다.** D1 의 `body` 열에 문서 JSON 을 그대로 둔다. 프로젝트는 지금처럼 언어별로 둔다.
- **스키마는 한 곳에 둔다.** 확장 목록을 admin 에디터와 콘텐츠 모듈이 같이 import 한다. 사이트 전용 노드:
  - 블록: `callout{tone, title}`, `figure{align, caption, width}`, `steps`/`step{title}`, `stats`/`stat{label, value}`, `mathBlock{tex}`
  - 글자: `noteLink{slug}`, `keys{keys, os}`, `abbr{title}`, `mathInline{tex}`
  - `figure.align` 은 `center`, `wide`, `left`, `right` 다. `left`, `right` 는 본문이 그림 옆으로 흐른다.
  - 표는 `extension-table` 이다. 칸 합치기(`colspan`, `rowspan`)와 머리글 행을 쓴다.
  - 코드 블록은 `language`, `file` 속성을 가진다.
- **색은 팔레트 이름만 저장한다.** 글자 색과 형광펜은 hex 가 아니라 `blue`, `red` 같은 hue 이름이다.
  테마가 0015 의 토큰으로 그리고, 모르는 이름은 버린다.
- **수식은 Temml 하나로 그린다.** `extension-mathematics` 는 KaTeX 가 peer 라서 쓰지 않는다. 수식 노드를
  직접 만들고, 에디터 안 미리보기도 사이트와 같은 Temml 로 그린다.
- **노트 링크는 slug 를 속성으로 가진 노드다.** 글자를 해석하지 않으므로 제목이 바뀌어도 링크가 깨지지 않는다.
  백링크는 지금처럼 빌드 때 모은다.
- **화면은 지금 렌더러를 그대로 쓴다.** 콘텐츠 모듈이 JSON 을 지금과 같은 hast 로 바꾼다. 화면 컴포넌트,
  목차, 백링크, shiki 토큰 나누기는 바뀌지 않고, 브라우저와 Worker 에 shiki 가 실리지 않는다.
  `static-renderer` 는 에디터 미리보기에만 쓴다.
- **에디터는 `/admin` 에서만 실린다.** 사이트 번들에는 Tiptap 이 없다.
- **Pro 확장과 Tiptap Cloud 는 쓰지 않는다**(0001). 협업, 댓글, AI, 변환 기능이 그쪽이다.
- **옛 본문은 한 번 옮긴다.** 지금 unified 가 만든 mdast 를 Tiptap JSON 으로 바꾸는 데이터 마이그레이션을
  만들고, 그 뒤 remark 계열 의존성을 뺀다.

## 결과

- 쓰는 사람이 문법을 외우지 않는다. 새 컴포넌트는 노드 하나와 hast 대응 하나를 더하는 일이다.
- 스키마에 있는 노드마다 hast 대응이 있는지 테스트가 본다. 대응이 없는 노드는 빌드를 멈춘다.
- 저장할 때 문서를 스키마로 검사한다. 모르는 노드나 속성은 저장하지 않는다.
- revision 비교는 JSON 줄이 아니라 문서의 글자로 한다. JSON diff 는 읽을 수 없다.
- 본문을 Markdown 으로 내보내는 기능은 없다. 필요해지면 `@tiptap/markdown` 을 그때 붙인다.

## 확인할 것

- `figure` 의 `left`, `right` 를 휴대폰 폭에서 `center` 로 바꿔 그릴지.
- 마이그레이션 뒤 옛 글과 프로젝트 본문의 화면이 지금과 같은지(같은 폭 스크린샷 비교).
