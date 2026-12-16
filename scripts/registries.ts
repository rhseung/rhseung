import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import type { Plugin } from 'vite';

const DEFINITIONS = 'src/shared/config/registries';
const PAGES = 'src/pages';
const OUTPUT = 'src/registries.gen.ts';

function camel(kebab: string) {
  return kebab.replaceAll(/-(\w)/g, (_, char: string) => char.toUpperCase());
}

function pascal(kebab: string) {
  const name = camel(kebab);
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}

function registryNames(root: string) {
  const dir = join(root, DEFINITIONS);
  if (!existsSync(dir)) {
    return [];
  }
  return readdirSync(dir)
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
    .map((file) => basename(file, '.ts'))
    .toSorted();
}

function entryIds(root: string, name: string) {
  const dir = join(root, PAGES);
  if (!existsSync(dir)) {
    return [];
  }
  return readdirSync(dir)
    .filter((slice) => existsSync(join(dir, slice, `${name}.ts`)))
    .toSorted();
}

function renderRegistry(name: string, ids: string[]) {
  const entry = camel(name);
  const collection = `${entry}s`;
  const definition = `${pascal(name)}Definition`;
  const idType = `${pascal(name)}Id`;
  const local = (id: string) => `${camel(id)}${pascal(name)}`;
  return {
    body: [
      `export const ${collection} = {`,
      ...ids.map((id) => `  '${id}': { ...${local(id)}, id: '${id}' },`),
      `} as const satisfies Record<string, ${definition} & { id: string }>;`,
      '',
      `export type ${idType} = keyof typeof ${collection};`,
      '',
      `export const ${entry}Ids: ${idType}[] = (Object.keys(${collection}) as ${idType}[]).toSorted(`,
      `  (a, b) => ${collection}[a].order - ${collection}[b].order,`,
      ');',
      '',
    ],
    imports: [
      `import type { ${definition} } from '@/shared/config/registries/${name}';`,
      ...ids.map((id) => `import { ${entry} as ${local(id)} } from '@/pages/${id}/${name}';`),
    ],
  };
}

function render(root: string) {
  const registries = registryNames(root).map((name) => renderRegistry(name, entryIds(root, name)));
  return [
    `// 생성물이다. scripts/registries.ts 가 ${DEFINITIONS}/*.ts 와 ${PAGES}/*/<이름>.ts 를 읽어 만든다.`,
    ...registries.flatMap((registry) => registry.imports),
    '',
    ...registries.flatMap((registry) => registry.body),
  ].join('\n');
}

export function generateRegistries(root = '.') {
  const output = join(root, OUTPUT);
  const next = render(root);
  if (existsSync(output) && readFileSync(output, 'utf8') === next) {
    return false;
  }
  writeFileSync(output, next);
  return true;
}

function regenerateOnChange(file: string) {
  const inPages = basename(dirname(dirname(file))) === 'pages';
  const isDefinition = dirname(file).endsWith(DEFINITIONS);
  if (inPages || isDefinition) {
    generateRegistries();
  }
}

export function registries(): Plugin {
  return {
    buildStart() {
      generateRegistries();
    },
    configureServer(server) {
      server.watcher.on('add', regenerateOnChange);
      server.watcher.on('unlink', regenerateOnChange);
    },
    name: 'registries',
  };
}

if (import.meta.main && generateRegistries()) {
  process.stdout.write(`registries: wrote ${OUTPUT}\n`);
}
