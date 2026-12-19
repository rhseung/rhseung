import addonA11y from '@storybook/addon-a11y';
import { definePreview } from '@storybook/react-vite';
import { useLayoutEffect } from 'react';
import { baseLocale, locales } from '@/shared/i18n';
import { overwriteGetLocale } from '@/shared/i18n/paraglide/runtime.js';
import { hues } from '@/shared/styles/palette';
import '@fontsource-variable/paper-mono/wght.css';
import 'pretendard-gov/dist/web/variable/pretendardvariable-gov-dynamic-subset.css';
import '@/shared/styles/global.css';
import '@/shared/styles/numeric-font.gen.css';

export default definePreview({
  addons: [addonA11y()],
  decorators: [
    (Story, { globals }) => {
      const dark = globals['theme'] === 'dark';
      const locale = locales.find((each) => each === globals['locale']) ?? baseLocale;
      const scheme = hues.find((hue) => hue === globals['scheme']);
      overwriteGetLocale(() => locale);
      useLayoutEffect(() => {
        document.documentElement.classList.toggle('dark', dark);
        document.documentElement.lang = locale;
      }, [dark, locale]);
      return (
        <div data-scheme={scheme}>
          <Story />
        </div>
      );
    },
  ],
  globalTypes: {
    locale: {
      description: '언어',
      toolbar: { dynamicTitle: true, icon: 'globe', items: [...locales] },
    },
    scheme: {
      description: '영역 색',
      toolbar: { dynamicTitle: true, icon: 'paintbrush', items: ['neutral', ...hues] },
    },
    theme: {
      description: '테마',
      toolbar: { dynamicTitle: true, icon: 'mirror', items: ['light', 'dark'] },
    },
  },
  initialGlobals: { locale: 'ko', scheme: 'neutral', theme: 'light' },
  parameters: {
    a11y: { test: 'error' },
    layout: 'centered',
  },
});
