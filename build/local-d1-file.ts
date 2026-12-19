import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const stateFolder = '.cloudflare/state/v3/d1/miniflare-D1DatabaseObject';

export function localDatabaseFile() {
  const files = readdirSync(stateFolder)
    .filter((name) => name.endsWith('.sqlite') && name !== 'metadata.sqlite')
    .map((name) => join(stateFolder, name))
    .toSorted((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  const [newest] = files;
  if (!newest) {
    throw new Error(`no local D1 database in ${stateFolder}`);
  }
  return newest;
}
