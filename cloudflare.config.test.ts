import { describe, expect, test } from 'vite-plus/test';
import config, { mediaBucket } from './cloudflare.config';

const allowed = ['ai', 'assets', 'browser', 'cron', 'd1', 'kv', 'secret', 'vectorize'];

interface Binding {
  name: string | undefined;
  type: string;
}

function bindings(mode: string): Binding[] {
  const resolved = typeof config === 'function' ? config({ isPreview: false, mode }) : config;
  return Object.values(resolved.worker.env ?? {}).map((binding) => {
    if (typeof binding !== 'object' || binding === null || !('type' in binding)) {
      return { name: undefined, type: 'var' };
    }
    const type = String(binding.type);
    const name = 'name' in binding && typeof binding.name === 'string' ? binding.name : undefined;
    return { name, type: type === 'text' ? 'var' : type };
  });
}

describe.each(['production', 'staging'])('%s worker', (mode) => {
  test('binds only products that stop at the free limit, plus the media bucket (ADR 0001)', () => {
    for (const { type } of bindings(mode).filter(({ type }) => type !== 'var' && type !== 'r2')) {
      expect(allowed).toContain(type);
    }
  });

  test('binds R2 only for the media bucket, which sits behind cache, WAF and rate limit rules (ADR 0001)', () => {
    for (const binding of bindings(mode).filter(({ type }) => type === 'r2')) {
      expect(binding.name).toBe(mediaBucket);
    }
  });
});
