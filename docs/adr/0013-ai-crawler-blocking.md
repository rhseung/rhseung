# 0013. AI 학습 crawler 차단

- 상태: 확정 (재작성 때 적용)
- 날짜: 2026-11-28

## 맥락

`OVERVIEW.md` 는 production 이 AI crawler 를 막는다고 적지만, 2026-11-28 에 cf CLI 로 읽은 zone 설정은
`ai_bots_protection: disabled` 이고 custom WAF ruleset 은 비어 있다. Cloudflare managed robots.txt 는
켜져 있다. AI Crawl Control 의 crawler 별 차단 상태는 cf 로 읽을 명령을 찾지 못했다.

## 결정

- 학습용 AI crawler 는 **AI Crawl Control** 로 막는다. 검색 crawler 와 AI assistant 는 통과시킨다.
- 저장소의 `robots.txt` 에는 sitemap 줄만 남긴다. crawler 별 의사 표시는 Cloudflare managed
  robots.txt 가 맡는다.

## 결과

- 지금 Astro 사이트에서는 켜지 않는다. 재작성 배포와 같이 켠다.
- `OVERVIEW.md` 의 설명은 재작성 때 실제 설정에 맞춰 고친다.

## 확인할 것

- AI Crawl Control 의 현재 상태를 대시보드에서 확인한다.
