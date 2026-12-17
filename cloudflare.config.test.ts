import { describe, expect, test } from 'vite-plus/test';
import config from './cloudflare.config';

const allowed = ['ai', 'assets', 'browser', 'cron', 'd1', 'kv', 'vectorize'];

function bindingTypes(mode: string) {
  const resolved = typeof config === 'function' ? config({ isPreview: false, mode }) : config;
  return Object.values(resolved.worker.env ?? {}).map((binding) =>
    typeof binding === 'object' &&
    binding !== null &&
    'type' in binding &&
    String(binding.type) !== 'text'
      ? String(binding.type)
      : 'var',
  );
}

describe.each(['production', 'staging'])('%s worker', (mode) => {
  test('binds only products that stop at the free limit (ADR 0001)', () => {
    for (const type of bindingTypes(mode).filter((type) => type !== 'var')) {
      expect(allowed).toContain(type);
    }
  });

  test('never binds R2, which has no spending cap (ADR 0001)', () => {
    expect(bindingTypes(mode)).not.toContain('r2');
  });
});
