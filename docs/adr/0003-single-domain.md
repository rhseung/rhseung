# 0003. 도메인은 하나만 쓴다

- 상태: 확정
- 날짜: 2026-11-28

## 맥락

admin 과 미디어를 `admin.rhseung.me`, `assets.rhseung.me` 로 떼는 안이 나왔다. 사용자는 별도
도메인을 원하지 않는다.

## 결정

- admin 은 같은 사이트의 `/admin` 이다.
- 미디어 전용 도메인을 두지 않는다. 미디어는 빌드가 정적 자산으로 낸다 (0001, 0004).
- 프로젝트별 랜딩 `xxx.rhseung.me` 는 **각 프로젝트 저장소**가 자기 Worker 로 배포한다. 이 저장소에
  넣지 않는다. 랜딩은 SEO 를 위해 정적 HTML 이어야 한다.

## 결과

- `/admin` 보호는 경로 기반 Access 앱이 맡는다 (0004).
- DNS 에 있는 iCloud 메일 레코드(MX, SPF, DKIM, DMARC, apple-domain TXT)는 건드리지 않는다.
  건드리면 메일이 끊긴다.
