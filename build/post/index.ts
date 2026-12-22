import { parseArgs } from 'node:util';
import { slugPattern } from '../../src/pages/admin/model/entry';
import { diff } from './commands/diff';
import { preview } from './commands/preview';
import { pull } from './commands/pull';
import { push } from './commands/push';

const usage = 'usage: bun run post <pull [--local] [--force] | diff | preview | push> <slug>';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { force: { type: 'boolean' }, local: { type: 'boolean' } },
});
const [command, slug] = positionals;

function run(name: string | undefined, entry: string) {
  switch (name) {
    case 'diff': {
      return diff(entry);
    }
    case 'preview': {
      return preview(entry);
    }
    case 'pull': {
      return pull(entry, values.local ? 'local' : 'production', values.force ?? false);
    }
    case 'push': {
      return push(entry);
    }
    default: {
      throw new Error(usage);
    }
  }
}

try {
  if (!slug || !slugPattern.test(slug)) {
    throw new Error(usage);
  }
  process.stdout.write(`${await run(command, slug)}\n`);
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
