const renamed: [RegExp, (match: RegExpExecArray) => string][] = [
  [/^\/blog\/?$/, () => '/posts'],
  [/^\/blog\/([^/]+)\/?$/, (match) => `/posts/${match[1] ?? ''}`],
  [/^\/resume(\/print)?\/?$/, () => '/career/resume'],
  [/^\/resume-(ko|en)\.pdf$/, () => '/career/resume'],
  [/^\/research\/[^/]+\/?$/, () => '/research'],
  [/^\/projects\/([^/]+)\/?$/, (match) => `/projects#${match[1] ?? ''}`],
];

export function legacyPath(path: string) {
  for (const [pattern, target] of renamed) {
    const match = pattern.exec(path);
    if (match) {
      return target(match);
    }
  }
  return undefined;
}

export function legacyLocale(path: string) {
  return /^\/resume-(ko|en)\.pdf$/.exec(path)?.[1];
}
