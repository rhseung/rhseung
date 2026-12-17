import { bindings, defineConfig } from 'cf/config';

export const databases = {
  production: { id: 'c3d1b93c-f4c8-4ec7-b07c-cf7de0741e66', name: 'rhseung' },
  staging: { id: '974b12b0-17d8-44c0-a950-bf02eb6df85f', name: 'rhseung-staging' },
};

export const mediaBucket = 'rhseung-media';

export default defineConfig(({ mode }) => ({
  worker: {
    compatibilityDate: '2026-12-01',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: './src/server.ts',
    env: {
      ACCESS_AUD: bindings.text(''),
      ACCESS_TEAM: bindings.text('green-sea-6b10.cloudflareaccess.com'),
      DB: bindings.d1(mode === 'staging' ? databases.staging : databases.production),
      DEPLOY_HOOK: bindings.secret(),
      MEDIA: bindings.r2({ name: mediaBucket }),
      MEDIA_ORIGIN: bindings.text('https://media.rhseung.me'),
    },
    name: mode === 'staging' ? 'rhseung-staging' : 'rhseung',
    previewUrls: false,
    workersDev: false,
  },
}));
