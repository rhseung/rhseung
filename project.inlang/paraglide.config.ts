import { defineConfig } from '@inlang/paraglide-js';

export default defineConfig({
  emitTsDeclarations: true,
  outdir: './src/shared/i18n/paraglide',
  strategy: ['cookie', 'preferredLanguage', 'baseLocale'],
});
