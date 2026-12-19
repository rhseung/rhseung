import type { LanguageInput } from 'shiki/core';

export interface CodeLanguage {
  aliases: readonly string[];
  id: string;
  load: LanguageInput;
  name: string;
}

export const codeLanguages: readonly CodeLanguage[] = [
  { aliases: [], id: 'c', load: async () => import('shiki/langs/c.mjs'), name: 'C' },
  { aliases: [], id: 'cmake', load: async () => import('shiki/langs/cmake.mjs'), name: 'CMake' },
  { aliases: ['c++'], id: 'cpp', load: async () => import('shiki/langs/cpp.mjs'), name: 'C++' },
  { aliases: [], id: 'css', load: async () => import('shiki/langs/css.mjs'), name: 'CSS' },
  { aliases: [], id: 'dart', load: async () => import('shiki/langs/dart.mjs'), name: 'Dart' },
  { aliases: [], id: 'diff', load: async () => import('shiki/langs/diff.mjs'), name: 'Diff' },
  {
    aliases: ['dockerfile'],
    id: 'docker',
    load: async () => import('shiki/langs/docker.mjs'),
    name: 'Dockerfile',
  },
  { aliases: [], id: 'glsl', load: async () => import('shiki/langs/glsl.mjs'), name: 'GLSL' },
  { aliases: [], id: 'go', load: async () => import('shiki/langs/go.mjs'), name: 'Go' },
  { aliases: [], id: 'html', load: async () => import('shiki/langs/html.mjs'), name: 'HTML' },
  { aliases: [], id: 'java', load: async () => import('shiki/langs/java.mjs'), name: 'Java' },
  {
    aliases: ['js', 'cjs', 'mjs'],
    id: 'javascript',
    load: async () => import('shiki/langs/javascript.mjs'),
    name: 'JavaScript',
  },
  { aliases: [], id: 'json', load: async () => import('shiki/langs/json.mjs'), name: 'JSON' },
  { aliases: [], id: 'jsx', load: async () => import('shiki/langs/jsx.mjs'), name: 'JSX' },
  {
    aliases: ['kt', 'kts'],
    id: 'kotlin',
    load: async () => import('shiki/langs/kotlin.mjs'),
    name: 'Kotlin',
  },
  { aliases: [], id: 'latex', load: async () => import('shiki/langs/latex.mjs'), name: 'LaTeX' },
  {
    aliases: ['makefile'],
    id: 'make',
    load: async () => import('shiki/langs/make.mjs'),
    name: 'Makefile',
  },
  {
    aliases: ['md'],
    id: 'markdown',
    load: async () => import('shiki/langs/markdown.mjs'),
    name: 'Markdown',
  },
  {
    aliases: ['ps', 'ps1', 'pwsh'],
    id: 'powershell',
    load: async () => import('shiki/langs/powershell.mjs'),
    name: 'PowerShell',
  },
  {
    aliases: ['py'],
    id: 'python',
    load: async () => import('shiki/langs/python.mjs'),
    name: 'Python',
  },
  { aliases: ['rs'], id: 'rust', load: async () => import('shiki/langs/rust.mjs'), name: 'Rust' },
  {
    aliases: ['bash', 'console', 'sh', 'shell', 'zsh'],
    id: 'shellscript',
    load: async () => import('shiki/langs/shellscript.mjs'),
    name: 'Shell',
  },
  { aliases: [], id: 'sql', load: async () => import('shiki/langs/sql.mjs'), name: 'SQL' },
  { aliases: [], id: 'swift', load: async () => import('shiki/langs/swift.mjs'), name: 'Swift' },
  { aliases: [], id: 'toml', load: async () => import('shiki/langs/toml.mjs'), name: 'TOML' },
  { aliases: [], id: 'tsx', load: async () => import('shiki/langs/tsx.mjs'), name: 'TSX' },
  {
    aliases: ['ts', 'cts', 'mts'],
    id: 'typescript',
    load: async () => import('shiki/langs/typescript.mjs'),
    name: 'TypeScript',
  },
  {
    aliases: ['typ'],
    id: 'typst',
    load: async () => import('shiki/langs/typst.mjs'),
    name: 'Typst',
  },
  { aliases: ['yml'], id: 'yaml', load: async () => import('shiki/langs/yaml.mjs'), name: 'YAML' },
];

export function codeLanguage(name: string) {
  return codeLanguages.find((language) => language.id === name || language.aliases.includes(name));
}
