import preview from '#.storybook/preview';
import { OrgAvatar } from '.';

const meta = preview.meta({
  args: { logo: null, name: 'GIST 인포팀' },
  component: OrgAvatar,
});

export const Default = meta.story({});
