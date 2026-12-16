import preview from '#.storybook/preview';
import { Kbd } from '.';

const meta = preview.meta({ args: { children: 'esc' }, component: Kbd });

export const Default = meta.story({});

export const Arrow = meta.story({ args: { children: '↵' } });
