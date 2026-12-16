import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import type { Plugin } from 'vite';

// 레지스트리는 폴더로 정의한다. `registry.ts` 가 있는 폴더가 레지스트리이고, 그 아래 `<id>/index.ts` 하나가 항목 하나다.
// 이름은 폴더 이름에서 나온다: `sections/` 는 `sections`, `sectionIds`, `SectionId`, 항목 export 는 `section`,
// 정의 타입은 registry.ts 의 `SectionDefinition` 이다. 항목을 더하려면 폴더를 만들기만 하면 된다.

const SOURCE = 'src';
const MARKER = 'registry.ts';
const OUTPUT = 'registry.gen.ts';

function camel(kebab: string) {
  return kebab.replaceAll(/-(\w)/g, (_, char: string) => char.toUpperCase());
}

function pascal(kebab: string) {
  const name = camel(kebab);
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}

function singular(plural: string) {
  return plural.endsWith('s') ? plural.slice(0, -1) : plural;
}

function findRegistries(dir: string): string[] {
  const found: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      found.push(...findRegistries(path));
    } else if (name === MARKER) {
      found.push(dir);
    }
  }
  return found;
}

function entryIds(registry: string) {
  return readdirSync(registry)
    .filter((name) => existsSync(join(registry, name, 'index.ts')))
    .toSorted();
}

function render(registry: string) {
  const plural = basename(registry);
  const one = singular(plural);
  const collection = camel(plural);
  const entry = camel(one);
  const definition = `${pascal(one)}Definition`;
  const idType = `${pascal(one)}Id`;
  const ids = entryIds(registry);
  const local = (id: string) => `${camel(id)}Entry`;
  return [
    `// 생성물이다. scripts/registries.ts 가 ${relative('.', registry)}/*/index.ts 를 읽어 만든다.`,
    `import type { ${definition} } from './registry';`,
    ...ids.map((id) => `import { ${entry} as ${local(id)} } from './${id}';`),
    '',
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
  ].join('\n');
}

export function generateRegistries(root = '.') {
  const written: string[] = [];
  for (const registry of findRegistries(join(root, SOURCE))) {
    const output = join(registry, OUTPUT);
    const next = render(registry);
    if (existsSync(output) && readFileSync(output, 'utf8') === next) {
      continue;
    }
    writeFileSync(output, next);
    written.push(output);
  }
  return written;
}

function regenerateOnChange(file: string) {
  if (file.endsWith(OUTPUT)) {
    return;
  }
  const owner = [dirname(file), dirname(dirname(file))];
  if (owner.some((dir) => existsSync(join(dir, MARKER)))) {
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
      server.watcher.on('unlinkDir', regenerateOnChange);
    },
    name: 'registries',
  };
}

if (import.meta.main) {
  for (const file of generateRegistries()) {
    process.stdout.write(`registries: wrote ${file}\n`);
  }
}
