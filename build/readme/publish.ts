import { AwsClient } from 'aws4fetch';
import { cloudflareAccount, mediaBucket } from '../../cloudflare.config';
import { fetchProfile } from './github/profile';
import { renderReadme } from './render';

const readmePrefix = 'readme/';

const cacheControl = 'public, max-age=3600';

function required(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set`);
  }
  return value;
}

const r2 = new AwsClient({
  accessKeyId: required('R2_ACCESS_KEY_ID'),
  region: 'auto',
  secretAccessKey: required('R2_SECRET_ACCESS_KEY'),
  service: 's3',
});
const endpoint = `https://${cloudflareAccount}.r2.cloudflarestorage.com/${mediaBucket}/`;

const cards = await renderReadme(await fetchProfile(required('README_GITHUB_TOKEN')));
await Promise.all(
  [...cards].map(async ([file, svg]) => {
    const response = await r2.fetch(new URL(readmePrefix + file, endpoint), {
      body: svg,
      headers: { 'cache-control': cacheControl, 'content-type': 'image/svg+xml' },
      method: 'PUT',
    });
    if (!response.ok) {
      throw new Error(`readme: uploading ${file} failed (${String(response.status)})`);
    }
    process.stdout.write(`readme: ${file} -> ${mediaBucket}/${readmePrefix}${file}\n`);
  }),
);
