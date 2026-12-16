import type { Temporal } from '../src/shared/lib/temporal';

function isInstant(value: unknown): value is Temporal.Instant {
  return (
    typeof value === 'object' &&
    value !== null &&
    Object.prototype.toString.call(value) === '[object Temporal.Instant]'
  );
}

function source(value: unknown): string {
  if (isInstant(value)) {
    return `Temporal.Instant.from(${JSON.stringify(value.toString())})`;
  }
  if (Array.isArray(value)) {
    return `[${value.map(source).join(',')}]`;
  }
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value).map(
      ([key, item]) => `${JSON.stringify(key)}:${source(item)}`,
    );
    return `{${entries.join(',')}}`;
  }
  return value === undefined ? 'undefined' : JSON.stringify(value);
}

export function moduleSource(exports: Record<string, readonly object[]>, temporalPath: string) {
  return [
    `import { Temporal } from ${JSON.stringify(temporalPath)};`,
    ...Object.entries(exports).map(([name, value]) => `export const ${name} = ${source(value)};`),
  ].join('\n');
}
