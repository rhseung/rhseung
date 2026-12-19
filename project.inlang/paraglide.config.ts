import { defineConfig } from '@inlang/paraglide-js';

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
