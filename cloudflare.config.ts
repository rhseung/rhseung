import { defineConfig } from 'cf/config';

export default defineConfig(({ mode }) => ({
  worker: {
    compatibilityDate: '2026-12-01',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: '@tanstack/react-start/server-entry',
    name: mode === 'staging' ? 'rhseung-staging' : 'rhseung',
    previewUrls: false,
    workersDev: false,
  },
}));
