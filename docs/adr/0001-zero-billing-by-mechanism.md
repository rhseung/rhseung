# 0001. 과금 0원을 장치로 막는다

- 상태: 확정 (최우선). Browser Rendering 과 이력서 PDF 의 KV 보관은 0016 이 바꿨다.
  글 사진은 2026-12-18 에 R2 로 바꿨다 (아래 "사진 저장소")
- 날짜: 2026-11-28

## 맥락

사용자는 "1원이라도 과금되지 않게" 를 원한다. 사람이 조심하는 것으로는 부족하고, 과금이 생길 길
자체가 없어야 한다.

2026-11-28 에 cf CLI 로 읽은 계정 상태다.

- 구독: Cloudflare Free (zone), Teams Free, **R2 Paid**. Workers Paid 는 없다.
- Workers Free 의 제품(Workers, KV, D1, Workers AI, Browser Rendering, Vectorize 등)은 한도를
  넘으면 **멈춘다**(429 등). 과금되지 않는다.
- **R2 에는 하드 상한이 없다.** spending limit 은 Workers 와 Durable Objects 에만 있다. 그래서 지금
  과금이 생길 수 있는 길은 R2 초과 사용 하나뿐이다.
- budget alert 는 알림일 뿐 과금을 막지 못한다.

## 결정

과금을 막는 장치를 세 겹으로 둔다. 바깥 겹일수록 강하다.

**1. 계정: 과금되는 구독을 두지 않는다.**

- R2 를 없애고 **R2 Paid 구독을 해지한다.** 이것만이 R2 과금을 원천적으로 막는다.
- **Workers Paid 로 올리지 않는다.** Free 에 남아 있어야 한도에서 멈춘다.
- 새 제품을 들일 때는 그 제품이 Free 에서 한도를 넘으면 멈추는지부터 확인한다. 멈추지 않고 과금되는
  제품은 쓰지 않는다.

**2. 저장소: 과금될 수 있는 설정은 테스트가 막는다.**

- Worker 설정(`cloudflare.config.ts`)의 binding 을 **허용 목록**으로 검사하는 테스트를 둔다. 허용
  목록 밖의 binding 이 들어오면 `verify` 가 실패한다.
- 허용 목록: Static Assets, KV, D1, Browser Rendering, Workers AI, Vectorize, Cron Triggers.
  전부 Free 에서 한도에 닿으면 멈추는 제품이다.
- **`r2_buckets` 는 명시적으로 금지한다.** 허용 목록에서 빠진 것만으로 충분하지만, 실패 메시지가
  이 ADR 을 가리키도록 따로 테스트 이름을 붙인다.
- 새 binding 을 허용 목록에 넣는 변경은 이 ADR 을 먼저 고친다.

**3. 감시: 과금 신호가 생기면 바로 안다.**

- budget alert 를 **$1** 로 둔다 (2026-11-28 에 $10 에서 낮춤, 정책 이름 `Budget alert 1 USD`, email).
- 구독 목록 정기 검사는 두지 않는다 (2026-12-18). GitHub 에 Cloudflare token 을 두지 않기로 했고,
  $1 budget alert 가 같은 신호를 준다. 구독은 필요할 때 `cf accounts subscriptions get` 으로 읽는다.
- 제품별 사용량 경보는 쓸 수 없다. usage-based billing notification 은 Pro 이상 요금제에서만 되고,
  spend policy(`cf billing spend-policies`)는 Workers 와 Durable Objects 만 받는다. R2 에 걸 수 있는
  장치는 budget alert 뿐이다.

## 결과

- 이력서 PDF 와 미디어 원본은 R2 대신 **KV** 에 둔다 (저장 1GB, 값 하나 25MiB 까지). 빌드가 KV 에서
  가져가 정적 자산으로 낸다.
- 한도를 넘으면 사이트 일부가 멈춘다. 정적 자산은 요청 수에 한도가 없어서 페이지는 계속 나간다.
  `run_worker_first` 로 worker 를 먼저 타는 경로는 Worker 요청 한도를 넘으면 429 가 된다.
- 순서: 새 사이트로 전환할 때 R2 를 비우고 binding 을 뺀 뒤 bucket 을 지우고 R2 Paid 를 해지한다.
  전환 작업을 맡은 쪽(Claude)이 한다 (2026-12-18). 그때까지 R2 는 공개 주소 없이 Worker 로만 읽혀서
  Workers Free 요청 한도(하루 10만)가 Class B 를 한 달 310만 아래로 묶는다. 무료 한도는 1,000만이다.

### 무료 한도 (2026-11 기준)

| 제품              | 한도                                            |
| ----------------- | ----------------------------------------------- |
| Workers 요청      | 하루 100,000                                    |
| Static Assets     | 요청 무제한, 버전당 파일 20,000 개              |
| Workers Builds    | 한 달 3,000 분, 계정 전체에서 동시 빌드 1 개    |
| KV                | 읽기 하루 100,000, 쓰기 하루 1,000, 저장 1GB    |
| D1                | 읽기 하루 500만 행, 쓰기 하루 10만 행, 저장 5GB |
| Browser Rendering | 하루 10 분                                      |
| Workers AI        | 하루 10,000 neurons                             |
| Vectorize         | 조회 한 달 3,000만 차원, 저장 500만 차원        |
| Cron Triggers     | 계정당 5 개                                     |
| Worker Previews   | Worker 당 100 개                                |
| Web Analytics     | 무료, 7 일 동안은 샘플링 없음                   |

## 사진 저장소 (2026-12-18)

관리 화면에서 올리는 글 사진은 **R2** 에 둔다. 사용자가 "사실상 0원" 을 받아들이고 고른 예외다.

- KV 는 과금이 구조적으로 0원이지만 사진 한 장을 볼 때마다 Worker 요청을 하나 쓴다. 사이트와 같은
  하루 10만 한도를 나눠 쓰게 된다.
- R2 는 공개 도메인에 붙이면 CDN 이 바로 내보내서 Worker 한도를 쓰지 않는다. 무료 한도(저장 10GB,
  쓰기 월 100만, 읽기 월 1,000만)는 개인 블로그 사용량의 수백 배다.
- 남는 위험은 캐시를 피하는 대량 요청 하나다. 세 겹으로 줄인다.
  - 캐시 규칙이 사진 도메인(`media.rhseung.me`)을 edge 와 브라우저에서 1년 캐시한다. 사진 주소는 내용
    hash 로 만들어 바뀌지 않게 한다.
    README 카드(`/readme/`)는 이 규칙에서 빼고, 원본의 `Cache-Control`(1시간)을 따르는 규칙을 따로 둔다
    (0040). 카드는 같은 주소로 매일 바뀌기 때문이다.
  - query string 을 캐시 키에서 빼는 옵션은 무료 요금제에 없다. 대신 WAF 규칙이 query string 이 붙은
    사진 요청을 막는다(403). 캐시를 피할 길이 없어진다.
  - rate limit 규칙 하나(무료 요금제 한도)가 같은 방문자의 요청을 10초에 60회로 묶는다.
  - $1 budget alert 가 과금을 바로 알린다 (email, 켜져 있음).
- 사진은 새 bucket `rhseung-media` 에 둔다 (APAC, 2026-12-18 생성). `rhseung-assets` 에는 공개하면 안 되는 유료
  글꼴이 있다.
- 재작성 전부터 있던 사진(프로젝트 커버, 이력 로고, 글 사진)도 2026-12-20 에 같은 hash 키로 R2 에 올리고
  D1 이 R2 주소를 가리키게 바꿨다. 저장소의 `public/media` 는 지웠다. 이제 모든 사진 값은 완전한 주소다.
- 그래서 R2 Paid 구독은 해지하지 않는다. 전환 때는 `rhseung-assets` bucket 만 비우고 지운다.
- binding 허용 목록 테스트는 R2 를 사진 bucket 하나에만 허용하도록 바꾼다.

## 확인할 것

- Workers AI, Vectorize, Browser Rendering 이 Free 계정에서 정말 멈추기만 하는지 공식 문서로 다시
  확인한다. 하나라도 초과 과금이 있으면 허용 목록에서 뺀다.
