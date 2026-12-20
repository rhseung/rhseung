import cloudflareLint from '@cloudflare/oxlint-config/vite-plus';
import { cloudflare } from '@cloudflare/vite-plugin';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { pandacss } from '@pandacss/vite';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import Icons from 'unplugin-icons/vite';
import { defineConfig, lazyPlugins } from 'vite-plus';
import type { OxlintConfig } from 'vite-plus/lint';
import { playwright } from 'vite-plus/test/browser-playwright';
import { content } from './build/content-plugin';
import { readme } from './build/readme/plugin';
import { registries } from './scripts/registries';

const sorting = {
  jsPlugins: [
    {
      name: 'perfectionist',
      specifier: import.meta.resolve('eslint-plugin-perfectionist'),
    },
  ],
  rules: {
    'perfectionist/sort-enums': ['error', { partitionByComment: true, sortByValue: 'always' }],
    'perfectionist/sort-heritage-clauses': 'error',
    'perfectionist/sort-interfaces': 'error',
    'perfectionist/sort-jsx-props': 'error',
    'perfectionist/sort-object-types': 'error',
    'perfectionist/sort-objects': ['error', { partitionByComment: true }],
  },
} satisfies OxlintConfig;

const fontDisplayBlock = {
  enforce: 'pre' as const,
  name: 'font-display-block',
  transform(code: string, id: string) {
    if (!/pretendard-gov|paper-mono/.test(id) || !id.includes('.css')) {
      return null;
    }
    return code.replaceAll(/font-display:\s*swap/g, 'font-display: block');
  },
};

const runsInWorker = !process.env['VITEST'] && !process.env['STORYBOOK'];

export default defineConfig({
  fmt: {
    ignorePatterns: [
      'bun.lock',
      'drizzle/**',
      'src/routeTree.gen.ts',
      'src/registries.gen.ts',
      'src/shared/i18n/paraglide/**',
      'styled-system/**',
    ],
    printWidth: 100,
    singleQuote: true,
    sortImports: { newlinesBetween: false },
    sortPackageJson: { sortScripts: true },
  },
  lint: {
    env: cloudflareLint.env,
    extends: [cloudflareLint, sorting],
    ignorePatterns: [
      ...cloudflareLint.ignorePatterns,
      'dist/**',
      'src/routeTree.gen.ts',
      'src/registries.gen.ts',
      'src/shared/i18n/paraglide/**',
      'styled-system/**',
    ],
    jsPlugins: [
      { name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' },
      { name: '@pandacss', specifier: '@pandacss/eslint-plugin/oxlint' },
      { name: 'paraglide', specifier: '@inlang/paraglide-js/eslint' },
    ],
    overrides: [
      {
        files: ['**/*.tsx'],
        rules: {
          '@typescript-eslint/no-misused-promises': [
            'error',
            { checksVoidReturn: { attributes: false } },
          ],
        },
      },
      {
        files: ['build/**'],
        rules: {
          '@pandacss/extraction-diagnostics': 'off',
          '@pandacss/file-not-included': 'off',
          '@pandacss/prefer-token': 'off',
        },
      },
      {
        files: ['src/shared/lib/temporal/index.ts'],
        rules: { 'no-restricted-imports': 'off' },
      },
      {
        files: ['*.config.ts', '.storybook/*', 'src/server.ts'],
        rules: { 'import/no-default-export': 'off' },
      },
    ],
    rules: {
      '@pandacss/extraction-diagnostics': 'error',
      '@pandacss/file-not-included': 'error',
      '@pandacss/no-debug': 'error',
      '@pandacss/no-deprecated': 'error',
      '@pandacss/no-dynamic-styling': 'error',
      '@pandacss/no-important': 'error',
      '@pandacss/no-invalid-nesting': 'error',
      '@pandacss/no-invalid-token-paths': 'error',
      '@pandacss/no-physical-properties': 'error',
      '@pandacss/no-primitive-token': 'error',
      '@pandacss/no-shorthand-longhand-mix': 'error',
      '@pandacss/no-unsafe-token-fn-usage': 'error',
      '@pandacss/prefer-text-style': 'error',
      '@pandacss/prefer-token': 'error',
      '@typescript-eslint/array-type': ['error', { default: 'array' }],
      'import/no-default-export': 'error',
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              message:
                '@/shared/lib/temporal 을 거친다. 네이티브 Temporal 이 생기면 그 파일만 고친다.',
              name: 'temporal-polyfill',
            },
          ],
        },
      ],
      'paraglide/no-dynamic-message-access': ['error', { messageModules: ['@/shared/i18n'] }],
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
  },
  plugins: lazyPlugins(() => [
    fontDisplayBlock,
    paraglideVitePlugin({ project: './project.inlang' }),
    registries(),
    content(),
    readme(),
    pandacss({ transform: true }),
    ...(runsInWorker ? [cloudflare({ viteEnvironment: { name: 'ssr' } }), tanstackStart()] : []),
    viteReact(),
    Icons({ compiler: 'jsx', jsx: 'react' }),
  ]),
  resolve: { tsconfigPaths: true },
  staged: {
    '*': 'vp check --fix',
  },
  test: {
    projects: [
      {
        extends: true,
        test: { include: ['*.test.ts', '{build,src,scripts}/**/*.test.ts'], name: 'unit' },
      },
      ...(['light', 'dark'] as const).map((theme) => ({
        extends: true,
        plugins: [storybookTest({ configDir: '.storybook', initialGlobals: { theme } })],
        test: {
          browser: {
            enabled: true,
            headless: true,
            instances: [{ browser: 'chromium' as const }],
            provider: playwright(),
          },
          name: `storybook:${theme}`,
        },
      })),
    ],
  },
});
