import { expect, waitFor } from 'storybook/test';
import preview from '#.storybook/preview';
import { markdownToTree } from '@/shared/lib/markdown';
import { Markdown } from '.';

const prose = await markdownToTree(`## 문단과 목록

문단에 **굵게**, _기울임_, \`인라인 코드\`, [링크](https://example.com), :mark[형광펜], H:sub[2]O 가 섞인다.
각주도 단다.[^1]

- 첫 항목
  - 중첩된 항목
- 둘째 항목

1. 하나
2. 둘

- [x] 끝낸 일
- [ ] 남은 일

> 인용은 인용이다.

| 이름 | 용도 |
| :--- | ---: |
| \`HostName\` | 셸 프롬프트 |

넓이는 $\\pi r^2$ 이고, 저장은 :keys[cmd s] 다.

$$
E = mc^2
$$

[^1]: 각주 내용.
`);

const blocks = await markdownToTree(`\`\`\`ts title="src/answer.ts"
export const answer: number = 42;
\`\`\`

\`\`\`zsh
# 설치
brew install chezmoi
\`\`\`

\`\`\`diff
- old
+ new
\`\`\`

\`\`\`
${Array.from({ length: 20 }, (_, index) => `line ${String(index + 1)}`).join('\n')}
\`\`\`

:::callout{tone="tip"}
알아 두면 좋은 것.
:::

:::callout{tone="warning" title="조심"}
되돌릴 수 없다.
:::

::::steps
:::step{title="설치"}
패키지를 설치한다.
:::
:::step{title="설정"}
파일을 고친다.
:::
::::

:::stats
::stat{value="800+" label="사용자"}
::stat{value="96.56배" label="가속"}
:::

:::details{summary="더 보기"}
숨긴 내용.
:::
`);

const meta = preview.meta({ args: { tree: prose }, component: Markdown });

export const Prose = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: '문단과 목록' })).toBeVisible();
    await expect(canvas.getByRole('checkbox', { name: '끝낸 일' })).toBeChecked();
  },
});

export const Blocks = meta.story({
  args: { tree: blocks },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('src/')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /9줄 더 보기|Show 9 more lines/ }));
    await waitFor(() =>
      expect(canvas.queryByRole('button', { name: /더 보기|more lines/ })).not.toBeInTheDocument(),
    );
    await expect(canvas.getAllByRole('note')).toHaveLength(2);
  },
});
