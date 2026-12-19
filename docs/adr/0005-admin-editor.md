# 0005. admin 에디터는 Markdown 원문 편집

- 상태: 대체됨: 0038
- 날짜: 2026-11-28

## 맥락

admin 에서 글을 쓸 에디터로 CodeMirror 6 과 Tiptap 을 비교했다. 글의 원본은 Markdown 이고,
사이트 전용 문법이 있다: directive(`:::callout`), `[[slug]]` 노트 링크, LaTeX 수식, 인용 키.

## 결정

- **Markdown 원문을 CodeMirror 6 으로 편집한다.** `@codemirror/lang-markdown` 을 쓴다.
- 처음에는 원문과 옆 패널 미리보기로 시작한다. 미리보기는 사이트와 같은 unified 렌더러로 그린다.
- 편집기에는 `[[` 뒤 slug 자동완성, directive 와 수식 문법 강조, 이미지 붙여넣기 업로드를 붙인다.
- 나중에 Obsidian 식 live preview 를 decoration 으로 덧붙인다. 커서가 없는 줄의 기호를 숨기고 수식을
  그 자리에서 렌더한다.

## 결과

- 저장된 원문과 편집하던 글이 항상 같다. revision diff 도 실제로 고친 줄만 보인다.

뺀 대안: Tiptap. 공식 `@tiptap/markdown` 이 양방향 변환을 하지만 변환 때마다 원문이 조금씩 바뀔 수
있고, 사이트 전용 문법마다 parse handler, render handler, node view 를 만들어야 한다. 일부 확장과
클라우드 기능은 유료라 0001 과도 맞지 않는다.
