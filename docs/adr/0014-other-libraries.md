# 0014. 그 밖의 라이브러리

- 상태: 제안. 노트 그래프는 0026 이 뺐다. `@cloudflare/playwright` 행은 0016 이 바꿨다
- 날짜: 2026-11-28

## 맥락

앞의 ADR 에서 따로 다루지 않은 의존성을 영역별로 다시 골랐다. 기준은 "충분히 유명한 것 중 가장 앞선
것" 이다. 각 프로젝트의 공식 블로그와 문서를 2026-11 기준으로 확인했다.

## 결정

**유지**

| 라이브러리                                           | 이유                                            |
| ---------------------------------------------------- | ----------------------------------------------- |
| React 19.2, Base UI 1.7                              | 가장 앞선 headless primitive                    |
| TanStack Query 5                                     | Router 와 통합                                  |
| zod 4                                                | 클라이언트에서는 `zod/mini`                     |
| es-toolkit                                           | 유틸 규칙 그대로                                |
| shiki 4                                              | 빌드 때만 씀                                    |
| unified (remark, rehype), `hast-util-to-jsx-runtime` | Markdown 과 directive 를 사이트 컴포넌트로 그림 |
| unified-latex, citation-js                           | LaTeX 와 BibTeX 를 이만큼 다루는 대안이 없음    |
| Playwright, Storybook 10, addon-a11y, addon-mcp      | 테스트 경계 그대로                              |
| faker, react-doctor, Bun 1.4                         |                                                 |

**바꿈**

| 지금                    | 재작성                      | 이유                                       |
| ----------------------- | --------------------------- | ------------------------------------------ |
| MDX                     | Markdown + remark-directive | 원본이 D1 의 Markdown 이 된다 (0004, 0005) |
| KaTeX                   | Temml (후보)                | MathML 만 내서 CSS 와 폰트 다운로드가 없다 |
| `@cloudflare/puppeteer` | `@cloudflare/playwright`    | e2e 와 같은 Playwright API                 |
| Vitest 4                | Vitest 5 (Vite+ 에 포함)    | browser mode Trace View                    |

**새로 들임**

| 용도        | 라이브러리                      | 비고                                      |
| ----------- | ------------------------------- | ----------------------------------------- |
| admin 폼    | TanStack Form                   | Drizzle 에서 나온 zod schema 를 그대로 씀 |
| 검색 (cmdk) | Pagefind 1.5 + Base UI Combobox | 빌드 때 정적 색인, Worker 비용 0          |
| OG 이미지   | Takumi                          | 막히면 Satori                             |
| 이미지 변환 | sharp                           | 빌드 때만                                 |
| 노트 그래프 | sigma.js + graphology           | WebGL, 그 페이지에서만 lazy load          |
| 페이지 전환 | View Transitions API            | 꼭 필요할 때만 Motion                     |

## 확인할 것

- Temml 과 KaTeX 를 연구 페이지의 수식으로 나란히 렌더해 품질을 비교한다.
- Pagefind 의 한국어 검색 품질. 1.5 에서 CJK 자동 분절이 들어왔다.
- Takumi 가 Pretendard GOV 와 Geist Mono 로 한국어 OG 이미지를 그리는지.
