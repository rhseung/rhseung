import type { Plugin } from 'vite';
import { fetchProfile } from './github/profile';
import type { ReadmeFile } from './render';
import { readmeFiles, renderReadme } from './render';

const published = 'https://rhseung.me/readme/';

async function republish() {
  const entries = await Promise.all(
    readmeFiles.map(async (file) => {
      const response = await fetch(new URL(file, published), {
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) {
        throw new Error(`readme: ${file} is not published yet (${String(response.status)})`);
      }
      return [file, await response.text()] as const;
    }),
  );
  return new Map<ReadmeFile, string>(entries);
}

async function draw(warn: (message: string) => void) {
  const token = process.env['GITHUB_TOKEN'];
  if (token) {
    try {
      return await renderReadme(await fetchProfile(token));
    } catch (error) {
      warn(`${String(error)}; reusing the published README cards`);
    }
  } else {
    warn('GITHUB_TOKEN is not set; reusing the published README cards');
  }
  try {
    return await republish();
  } catch (error) {
    warn(`${String(error)}; building without README cards`);
    return null;
  }
}

export function readme(): Plugin {
  let cards: ReturnType<typeof draw> | undefined;
  return {
    configureServer(server) {
      server.middlewares.use('/readme', (request, response, next) => {
        const file = readmeFiles.find((name) => request.url === `/${name}`);
        if (!file) {
          next();
          return;
        }
        cards ??= draw((message) => server.config.logger.warn(message));
        void cards.then((drawn) => {
          const svg = drawn?.get(file);
          if (!svg) {
            next();
            return;
          }
          response.setHeader('content-type', 'image/svg+xml');
          response.end(svg);
        });
      });
    },
    async generateBundle() {
      if (this.environment.name !== 'client') {
        return;
      }
      cards ??= draw((message) => this.warn(message));
      for (const [file, svg] of (await cards) ?? []) {
        this.emitFile({ fileName: `readme/${file}`, source: svg, type: 'asset' });
      }
    },
    name: 'readme',
  };
}
