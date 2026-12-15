import cloudflareLint from '@cloudflare/oxlint-config/vite-plus';
import { cloudflare } from '@cloudflare/vite-plugin';
import { pandacss } from '@pandacss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig, lazyPlugins } from 'vite-plus';
import type { OxlintConfig } from 'vite-plus/lint';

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

export default defineConfig({
  fmt: {
    ignorePatterns: ['bun.lock', 'src/routeTree.gen.ts', 'styled-system/**'],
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
      'styled-system/**',
    ],
    jsPlugins: [
      { name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' },
      { name: '@pandacss', specifier: '@pandacss/eslint-plugin/oxlint' },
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
        files: ['*.config.ts'],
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
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
  },
  plugins: lazyPlugins(() => [
    pandacss({ transform: true }),
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tanstackStart(),
    viteReact(),
  ]),
  resolve: { tsconfigPaths: true },
  staged: {
    '*': 'vp check --fix',
  },
});
