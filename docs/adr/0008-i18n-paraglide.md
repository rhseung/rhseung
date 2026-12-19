# 0008. i18n 은 Paraglide JS 2

- 상태: 확정. 버전 3 과 주소 모양은 0030 이 정했다
- 날짜: 2026-11-28

## 맥락

지금은 i18next, react-i18next, i18next-cli 와 생성되는 타입 파일로 ko, en 을 낸다. 언어는 URL 이
정한다.

## 결정

- **Paraglide JS 2** 로 바꾼다. TanStack Router 의 i18n 가이드가 권하는 방식이다.
- 메시지는 컴파일된 함수가 되어 타입이 맞춰지고, 쓰지 않는 메시지는 번들에서 빠진다.
- 언어는 계속 URL 이 정한다. Paraglide 의 URL 전략을 쓴다.

## 결과

- i18next 셋과 `bun run gen` 의 key 추출 흐름, `i18n-keys` skill 이 새 흐름으로 바뀐다.
- 사용자는 이후 다른 프로젝트에서도 Paraglide 를 쓸 생각이다.

## 확인할 것

- 번들 크기. 경쟁사(Intlayer) 벤치마크가 tree-shaking 을 문제 삼았다. 직접 재 본다.

참고: [TanStack Router i18n](https://tanstack.com/router/latest/docs/guide/internationalization-i18n),
[Paraglide JS](https://github.com/opral/paraglide-js),
[Intlayer 벤치마크](https://intlayer.org/doc/benchmark/tanstack)
