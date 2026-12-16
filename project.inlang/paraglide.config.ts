import { defineConfig } from '@inlang/paraglide-js';

// 옛 사이트의 /ko/..., /en/... 링크가 그대로 살아 있도록 두 언어 모두 접두사를 붙인다. 접두사가 없는 주소는
// 쿠키, 브라우저 언어 순으로 정해 리다이렉트한다.
export default defineConfig({
  emitTsDeclarations: true,
  outdir: './src/shared/i18n/paraglide',
  strategy: ['url', 'cookie', 'preferredLanguage', 'baseLocale'],
  urlPatterns: [
    {
      localized: [
        ['ko', '/ko/:path(.*)?'],
        ['en', '/en/:path(.*)?'],
      ],
      pattern: '/:path(.*)?',
    },
  ],
});
