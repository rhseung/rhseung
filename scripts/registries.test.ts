import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vite-plus/test';
import { generateRegistries } from './registries';

let root = '';

function entry(registry: string, id: string) {
  mkdirSync(join(root, 'src', registry, id), { recursive: true });
  writeFileSync(join(root, 'src', registry, id, 'index.ts'), '');
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'registries-'));
  mkdirSync(join(root, 'src/config/content-kinds'), { recursive: true });
  writeFileSync(join(root, 'src/config/content-kinds/registry.ts'), '');
});

afterEach(() => rmSync(root, { force: true, recursive: true }));

function output() {
  return readFileSync(join(root, 'src/config/content-kinds/registry.gen.ts'), 'utf8');
}

test('names come from the folder, kebab-case ids become camel-case locals', () => {
  entry('config/content-kinds', 'post');
  entry('config/content-kinds', 'side-project');
  generateRegistries(root);
  expect(output()).toContain("import type { ContentKindDefinition } from './registry';");
  expect(output()).toContain("import { contentKind as sideProjectEntry } from './side-project';");
  expect(output()).toContain("'side-project': { ...sideProjectEntry, id: 'side-project' },");
  expect(output()).toContain('export type ContentKindId = keyof typeof contentKinds;');
  expect(output()).toContain('export const contentKindIds: ContentKindId[]');
});

test('a folder without index.ts is not an entry', () => {
  entry('config/content-kinds', 'post');
  mkdirSync(join(root, 'src/config/content-kinds/shared'));
  generateRegistries(root);
  expect(output()).not.toContain('shared');
});

test('an unchanged registry is not rewritten', () => {
  entry('config/content-kinds', 'post');
  expect(generateRegistries(root)).toHaveLength(1);
  expect(generateRegistries(root)).toHaveLength(0);
});
