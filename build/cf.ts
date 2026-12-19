import type { ExecFileSyncOptionsWithStringEncoding } from 'node:child_process';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const bin = join(process.cwd(), 'node_modules', 'cf', 'bin', 'cf');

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
