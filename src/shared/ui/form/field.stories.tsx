import { useState } from 'react';
import { expect } from 'storybook/test';
import LinkIcon from '~icons/keyline-icons/link';
import preview from '#.storybook/preview';
import { Field, Switch, TextArea, TextField } from '.';

function ProjectForm() {
  const [title, setTitle] = useState('rhseung.dev');
  const [slug, setSlug] = useState('rhseung-dev');
  const [repo, setRepo] = useState('htps://github.com/rhseung');
  const [summary, setSummary] = useState('개인 사이트와 직접 만든 관리 화면.');
  const bad = !repo.startsWith('https://');
  return (
    <div style={{ display: 'grid', gap: 20, maxWidth: 480 }}>
      <Field.Root>
        <Field.Label required>제목</Field.Label>
        <TextField onChange={(event) => setTitle(event.target.value)} value={title} />
      </Field.Root>
      <Field.Root>
        <Field.Label>주소 이름</Field.Label>
        <TextField
          onChange={(event) => setSlug(event.target.value)}
          prefix="/projects/"
          value={slug}
        />
        <Field.Hint>영문 소문자, 숫자, 하이픈</Field.Hint>
      </Field.Root>
      <Field.Root invalid={bad}>
        <Field.Label>저장소</Field.Label>
        <TextField icon={LinkIcon} onChange={(event) => setRepo(event.target.value)} value={repo} />
        <Field.Hint>공개 저장소 주소</Field.Hint>
        <Field.Error match={bad}>https:// 로 시작해야 합니다</Field.Error>
      </Field.Root>
      <Field.Root>
        <Field.Label>요약</Field.Label>
        <Field.Description>목록 카드와 검색 결과에 그대로 보입니다.</Field.Description>
        <TextArea
          maxLength={120}
          onChange={(event) => setSummary(event.target.value)}
          value={summary}
        />
      </Field.Root>
      <Field.Root orientation="horizontal">
        <Field.Label>목록에 보이기</Field.Label>
        <Field.Description>끄면 주소로만 들어올 수 있습니다</Field.Description>
        <Switch defaultChecked />
      </Field.Root>
    </div>
  );
}

const meta = preview.meta({ component: ProjectForm });

export const Default = meta.story({});

export const LabelsTheControl = meta.story({
  play: async ({ canvas, userEvent }) => {
    const title = canvas.getByRole('textbox', { name: '제목' });
    await userEvent.clear(title);
    await userEvent.type(title, 'canvas');
    await expect(title).toHaveValue('canvas');
    await expect(canvas.getByRole('textbox', { name: '저장소' })).toHaveAccessibleDescription(
      'https:// 로 시작해야 합니다',
    );
    await expect(canvas.queryByText('공개 저장소 주소')).not.toBeInTheDocument();
  },
});

export const FixesTheError = meta.story({
  play: async ({ canvas, userEvent }) => {
    const repo = canvas.getByRole('textbox', { name: '저장소' });
    await userEvent.clear(repo);
    await userEvent.type(repo, 'https://github.com/rhseung');
    await expect(canvas.queryByText('https:// 로 시작해야 합니다')).not.toBeInTheDocument();
    await expect(canvas.getByText('공개 저장소 주소')).toBeVisible();
  },
});
