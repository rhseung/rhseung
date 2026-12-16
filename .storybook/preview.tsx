import addonA11y from '@storybook/addon-a11y';
import { definePreview } from '@storybook/react-vite';
import { useLayoutEffect } from 'react';
import { baseLocale, locales } from '@/shared/i18n';
import { overwriteGetLocale } from '@/shared/i18n/paraglide/runtime.js';
import { hues } from '@/shared/styles/palette';
import '@fontsource-variable/paper-mono/wght.css';
import 'pretendard-gov/dist/web/variable/pretendardvariable-gov-dynamic-subset.css';
import '@/shared/styles/global.css';

export default definePreview({
  addons: [addonA11y()],
  decorators: [
    (Story, { globals }) => {
      const dark = globals['theme'] === 'dark';
      const locale = locales.find((each) => each === globals['locale']) ?? baseLocale;
      const scheme = hues.find((hue) => hue === globals['scheme']);
      // 사이트는 요청마다 언어가 정해지지만 Storybook 은 한 문서에서 언어를 바꾼다. 렌더 전에 덮어써야 메시지가 그 언어로 나온다.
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
