블로그를 새로 깔면 제일 먼저 하는 일이 이거다. 글 하나를 만들어서 쓸 수 있는 걸 전부 넣어보고,
뭐가 깨지는지 본다. 깨진 건 대개 스타일 하나가 빠졌거나 플러그인이 안 붙은 거다.

# 제목 1

## 제목 2

### 제목 3

#### 제목 4

##### 제목 5

###### 제목 6

### 제목에 `코드`와 [링크](/posts)를 넣으면

앵커가 어떻게 잡히는지도 같이 본다.

## 문단과 줄바꿈

문단은 빈 줄로 나뉜다. 이 문장은 위 문단과 별개다.

한 문단 안에서 줄을 끊으려면 역슬래시를 쓴다.\
이 줄은 같은 문단의 새 줄이다.

이스케이프도 된다 -- \*별표는 별표로\*, \_밑줄은 밑줄로\_, \`백틱은 백틱으로\`.

## 인라인 서식

**굵게**, _기울임_, **_굵은 기울임_**, ~~취소선~~, `인라인 코드`,
그리고 백틱이 든 코드 `` `이렇게` ``.

HTML 도 그대로 산다 -- H:sub[2]O, x:sup[2], :mark[형광펜],

:abbr[CSS]{title="Cascading Style Sheets"}, :kbd[Ctrl].

이모지도 나온다 🎉 🇰🇷 👨‍💻

## 링크

- 인라인 링크: [글 목록](/posts)
- 제목 달린 링크: [프로젝트](/projects '마우스를 올리면 뜬다')
- 참조식 링크: [Astro][astro] 와 [같은 참조를 두 번][astro]
- 그냥 URL: https://astro.build
- 꺾쇠 자동 링크는 MDX 에서 못 쓴다 -- `<` 를 JSX 로 읽는다. `[텍스트](주소)` 로 적는다.
- 같은 글 안 앵커: [목록으로](#목록)

[astro]: https://astro.build 'Astro 공식 사이트'

## 목록

### 순서 없는 목록

- 첫 항목
- 중첩도 된다
  - 두 번째 깊이
    - 세 번째 깊이
- `코드`와 **서식**이 든 항목

### 순서 있는 목록

1. 첫 항목
2. 두 번째
   1. 중첩된 번호
   2. 축이 흐트러지지 않아야 한다
3. 세 번째

5부터 시작하는 목록도 있다.

5. 다섯
6. 여섯
7. 일곱

### 느슨한 목록

- 항목 사이에 빈 줄이 있으면 각 항목이 문단이 된다.

- 그래서 이 항목은 위 항목과 간격이 넓다.

- 세 번째 항목.

### 항목 안에 블록 넣기

1. 코드 블록을 품은 항목

   ```sh
   bun run dev
   ```

2. 인용을 품은 항목

   > 목록 안에서도 인용은 인용이다.

3. 표를 품은 항목

   | 키  | 값  |
   | --- | --- |
   | a   | 1   |

### 체크박스

- [x] 끝낸 일
- [ ] 안 끝낸 일
- [ ] 체크박스가 글머리와 같은 축에 서는지

## 인용

> 좋은 코드는 아예 쓰지 않은 코드다.
>
> > 인용 안의 인용.
>
> 인용 안에서도 **서식**과 `코드`가 살고, 목록도 들어간다.
>
> - 첫 항목
> - 두 번째 항목
>
> ```ts
> const quoted = true;
> ```

## 코드

### 인라인

인라인은 `const x = 1` 처럼.

### 언어를 적은 블록

```ts
type Shortcut = readonly string[];

export function press(keys: Shortcut): string {
  return keys.map((key) => key.toUpperCase()).join(' + ');
}
```

```sh
bun run dev
```

```diff
- const old = '지운 줄';
+ const next = '더한 줄';
```

### 언어를 안 적은 블록

```
plain text
  들여쓰기가 그대로 남는다
```

### 가로로 긴 블록

가로로 긴 줄은 블록 안에서 스크롤돼야 한다.

```ts
export const wide = {
  alpha: 1,
  bravo: 2,
  charlie: 3,
  delta: 4,
  echo: 5,
  foxtrot: 6,
  golf: 7,
  hotel: 8,
  india: 9,
};
```

## 표

### 기본

| 컬렉션     | 원본                                 | 언어 처리 |
| ---------- | ------------------------------------ | --------- |
| `posts`    | `content/posts/<slug>/<lang>.mdx`    | 파일 이름 |
| `projects` | `content/projects/<slug>/<lang>.mdx` | 파일 이름 |

### 정렬

| 왼쪽   |  가운데   |    오른쪽 |
| :----- | :-------: | --------: |
| left   |  center   |     right |
| 짧게   | 조금 길게 | 아주 길게 |
| `code` | **굵게**  |  _기울임_ |

### 가로로 긴 표

| 키     | 맥                 | 윈도우                      | 리눅스                      | 비고      | 추가 | 더  | 또  | 계속 |
| ------ | ------------------ | --------------------------- | --------------------------- | --------- | ---- | --- | --- | ---- |
| 팔레트 | :keys[cmd shift p] | :keys[ctrl shift p]{os=win} | :keys[ctrl shift p]{os=win} | 전부 같다 | a    | b   | c   | d    |
| 저장   | :keys[cmd s]       | :keys[ctrl s]{os=win}       | :keys[ctrl s]{os=win}       | 습관      | e    | f   | g   | h    |

## 단축키

:keys[cmd shift p] 하나면 나머지는 거기서 다 찾을 수 있다. 취소는
:keys[esc], 확정은 :keys[enter].

## 수식

### 문장 안에서

문장 안에 $E = mc^2$ 처럼 넣는다.

### 따로 떼서

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

### 여러 줄 정렬

$$
\begin{aligned}
f(x) &= (x+1)^2 \\
     &= x^2 + 2x + 1
\end{aligned}
$$

## 이미지

### 그대로 넣기

![가로 사진 560x320](https://picsum.photos/seed/plain/560/320)

### 링크로 감싸기

제목을 달고 링크로 감싼 이미지.

[![같은 사진 560x320 을 링크로 감쌌다](https://picsum.photos/seed/plain/560/320 '마우스를 올리면 뜬다')](/projects)

### 캡션 달기

:::figure{caption="캡션은 본문보다 작고 흐리게, 본문과 같은 축에 선다"}

![캡션이 달린 가로 사진 560x320](https://picsum.photos/seed/plain/560/320)

:::

### 비율별

원격 이미지는 `astro:assets` 최적화를 안 탄다 - 아래 넷은 picsum 이 주는 그대로다.
화면 폭을 줄여가며 어디서 깨지는지 보라고 넣어뒀다.

첫 장만 본문보다 커서 폭에 맞춰 줄고, 나머지 셋은 원본이 작아 그 크기 그대로 선다.

![가로로 긴 파노라마 2400x600](https://picsum.photos/seed/pano/2400/600)

![본문보다 좁은 600x400](https://picsum.photos/seed/mid/600/400)

![좁고 세로로 긴 300x450](https://picsum.photos/seed/tallish/300/450)

![원본이 작은 160x120](https://picsum.photos/seed/thumb/160/120)

---

## MDX

### 중괄호 표현식

중괄호는 표현식이다 -- 2 + 2 는 {2 + 2}, 오늘 연도는 {new Date().getFullYear()}.
글자로 쓰려면 이스케이프한다 \{ 이렇게 \}.

### Callout

:::callout{tone="note" title="참고"}

`Callout` 은 문단 흐름을 끊고 하나를 강조한다. 안에서도 목록과 `코드`가 그대로 산다.

- 첫 항목
- 두 번째 항목

:::

:::callout{tone="tip" title="팁"}

:keys[caps] 를 :keys[ctrl] 로 바꾸면 새끼손가락이 산다.

:::

:::callout{tone="important" title="중요"}

GitHub 의 알림 다섯 종을 그대로 따른다 - note, tip, important, warning, caution.

:::

:::callout{tone="warning" title="주의"}

:keys[cmd q] 와 :keys[cmd w] 는 한 칸 차이다.

:::

:::callout{tone="caution" title="위험"}

되돌릴 수 없는 일에만 쓴다. 다섯 개가 다 흔해지면 아무것도 안 눈에 띈다.

:::

### Stats

:::stats
::stat{value="23" label="매핑된 키"}
::stat{value="0px" label="정렬 편차"}
::stat{value="5" label="스토리"}
:::

### Steps

::::steps

:::step{title="글을 만든다"}

`src/content/posts/<slug>/` 에 `index.ts` 와 `ko.mdx` 를 두면 라우트가 생긴다.
번역이 없는 언어에서는 원문 위에 안내가 붙는다.

:::

:::step{title="문법을 넣는다"}

표, 수식, 각주, 체크박스까지 한 번에 확인한다.

:::

:::step{title="깨진 걸 고친다"}

대개 `prose` 스타일 하나가 빠져 있다.

:::

::::

### Detail

:::details{summary="전체 키 목록"}

:keys[cmd] :keys[opt] :keys[ctrl]
:keys[shift] :keys[caps] :keys[fn]
:keys[enter] :keys[tab] :keys[backtab]
:keys[backspace] :keys[del] :keys[esc]
:keys[space] :keys[up] :keys[down]
:keys[left] :keys[right] :keys[pageup]
:keys[pagedown] :keys[home] :keys[end]
:keys[eject] :keys[win]

:::

## 구분선

세 개 이상의 하이픈이 한 줄에 있으면 구분선이다. 위 이미지와 MDX 사이에도 하나 있다.

---

## 각주

각주는 이렇게 달고[^1], 여러 개도 된다[^2]. 본문 순서와 상관없이 아래에 모인다.

여기까지 멀쩡하면 글을 써도 된다.

[^1]: 첫 각주. 안에서도 `코드`와 [링크](/posts)가 산다.

[^2]: 둘째 각주.
