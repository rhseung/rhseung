import { bindings, defineConfig } from 'cf/config';

export const databases = {
  production: { id: 'c3d1b93c-f4c8-4ec7-b07c-cf7de0741e66', name: 'rhseung' },
  staging: { id: '974b12b0-17d8-44c0-a950-bf02eb6df85f', name: 'rhseung-staging' },
};

export const cloudflareAccount = '2f2687151f4968222cf4ad7c59ff0d68';

export const mediaBucket = 'rhseung-media';

export const mediaOrigin = 'https://media.rhseung.me';

export const workersBuilds = {
  account: cloudflareAccount,
  worker: '0bf5aa0c8bb84f5d92fbb1132e5f1700',
};

export const accessAudiences = {
  production: '478d07a999268655b1a2699daeb1b74bdaffde59c3428852c708bdfc38010c8e',
  staging: '5ed074ce884f60ee2b7154a5b1f8746ee52b116f7b551216e14d6ad2adb128c0',
};

export default defineConfig(({ mode }) => ({
  worker: {
    compatibilityDate: '2026-12-01',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: './src/server.ts',
    env: {
      ACCESS_AUD: bindings.text(
        mode === 'staging' ? accessAudiences.staging : accessAudiences.production,
      ),
      ACCESS_TEAM: bindings.text('green-sea-6b10.cloudflareaccess.com'),
      BUILDS_ACCOUNT: bindings.text(workersBuilds.account),
      BUILDS_TOKEN: bindings.secret(),
      BUILDS_WORKER: bindings.text(workersBuilds.worker),
      DB: bindings.d1(mode === 'staging' ? databases.staging : databases.production),
      DEPLOY_HOOK: bindings.secret(),
      MEDIA: bindings.r2({ name: mediaBucket }),
      MEDIA_ORIGIN: bindings.text(mediaOrigin),
    },
    name: mode === 'staging' ? 'rhseung-staging' : 'rhseung',
    previewUrls: false,
    workersDev: false,
  },
}));
