import type { ExecFileSyncOptionsWithStringEncoding } from 'node:child_process';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('../node_modules/cf/bin/cf', import.meta.url));

export function cf(
  args: string[],
  options: Omit<ExecFileSyncOptionsWithStringEncoding, 'encoding'> = {},
) {
  const profile = process.env['CF_PROFILE'];
  return execFileSync('node', [bin, ...args, ...(profile ? ['--profile', profile] : [])], {
    ...options,
    encoding: 'utf8',
  });
}
