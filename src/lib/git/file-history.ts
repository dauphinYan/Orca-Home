import { execFileSync } from 'node:child_process';

const root = process.cwd();

const cache = new Map<string, Map<string, Date>>();

export function getLastCommitDates(pathspec: string): Map<string, Date> {
  const cached = cache.get(pathspec);

  if (cached) {
    return cached;
  }

  // Read history once per pathspec, with NUL separators for paths containing spaces.
  const history = execFileSync(
    'git',
    ['log', '--format=commit:%ct', '--name-only', '-z', '--no-renames', '--', pathspec],
    { cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 },
  );

  const dates = new Map<string, Date>();

  let committedAt: Date | undefined;

  for (const entry of history.split('\0')) {
    const value = entry.replace(/^\r?\n/, '');

    if (value.startsWith('commit:')) {
      committedAt = new Date(Number(value.slice(7)) * 1000);
    } else if (value && committedAt && !dates.has(value)) {
      dates.set(value, committedAt);
    }
  }

  cache.set(pathspec, dates);

  return dates;
}
