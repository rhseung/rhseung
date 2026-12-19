import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vite-plus/test';
import { generateRegistries } from './registries';

let root = '';

function write(path: string) {
  mkdirSync(join(root, path, '..'), { recursive: true });
  writeFileSync(join(root, path), '');
}

function output() {
  return readFileSync(join(root, 'src/registries.gen.ts'), 'utf8');
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'registries-'));
  write('src/shared/config/registries/content-kind.ts');
});

afterEach(() => rmSync(root, { force: true, recursive: true }));

test('a page slice with a file named after the registry is an entry', () => {
  write('src/pages/post/content-kind.ts');
  write('src/pages/side-project/content-kind.ts');
  generateRegistries(root);
  expect(output()).toContain(
    "import type { ContentKindDefinition } from '@/shared/config/registries/content-kind';",
  );
  expect(output()).toContain(
    "import { contentKind as sideProjectContentKind } from '@/pages/side-project/content-kind';",
  );
  expect(output()).toContain("'side-project': { ...sideProjectContentKind, id: 'side-project' },");
  expect(output()).toContain('export type ContentKindId = keyof typeof contentKinds;');
  expect(output()).toContain('export const contentKindIds: ContentKindId[]');
});

test('a page slice without the file is not an entry', () => {
  write('src/pages/post/content-kind.ts');
  write('src/pages/resume/ui/resume.tsx');
  generateRegistries(root);
  expect(output()).not.toContain('resume');
});

test('each registry only collects its own file name', () => {
  write('src/shared/config/registries/section.ts');
  write('src/pages/home/section.ts');
  write('src/pages/post/content-kind.ts');
  generateRegistries(root);
  expect(output()).toContain("'home': { ...homeSection, id: 'home' },");
  expect(output()).not.toContain('homeContentKind');
  expect(output()).not.toContain('postSection');
});

test('unchanged registries are not rewritten', () => {
  write('src/pages/post/content-kind.ts');
  expect(generateRegistries(root)).toBe(true);
  expect(generateRegistries(root)).toBe(false);
});
