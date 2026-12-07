import { parseArgs } from 'node:util';
import { fetchChangelogData } from '@mui/internal-code-infra/changelog';
import type { ChangelogProgress } from '@mui/internal-code-infra/changelog';
import { getRateLimitRetryTime } from '@mui/internal-code-infra/github';
import renderChangelog from './changelog.mts';

const REPO = 'material-ui';
const MINUTE = 60_000;

const HELP = `Prints the changelog of a release.

Options:
  --lastRelease  Git reference (tag/commit) of the last release, such as v5.0.0-alpha.23. Defaults to
                 the last version tag.
  --release      Git reference (tag/branch) of the new release. Defaults to master on GitHub.
  --help         Show this help.`;

const { values } = parseArgs({
  options: {
    lastRelease: { type: 'string' },
    // #target-branch-reference
    release: { type: 'string', default: 'master' },
    help: { type: 'boolean' },
  },
});

function print(text: string) {
  process.stdout.write(`${text}\n`);
}

/** Progress on one line of stderr, which a terminal shows and redirected output leaves out. */
function createProgress() {
  let currentPhase: string | undefined;

  return {
    report: ({ phase, count, total }: ChangelogProgress) => {
      if (currentPhase !== undefined && currentPhase !== phase) {
        process.stderr.write('\n');
      }
      currentPhase = phase;
      process.stderr.write(`\r${phase} ${count}/${total}`);
    },
    end: () => {
      if (currentPhase !== undefined) {
        process.stderr.write('\n');
      }
    },
  };
}

if (values.help) {
  print(HELP);
} else {
  const progress = createProgress();

  try {
    const data = await fetchChangelogData({
      repo: REPO,
      lastRelease: values.lastRelease,
      release: values.release,
      onProgress: process.stderr.isTTY ? progress.report : undefined,
    }).finally(progress.end);

    print(renderChangelog(data));
  } catch (error) {
    const retryAt = getRateLimitRetryTime(error);

    if (!retryAt) {
      throw error;
    }

    const minutes = Math.ceil((retryAt.getTime() - Date.now()) / MINUTE);

    console.error(
      `GitHub API rate limit exceeded. Try again after ${retryAt.toLocaleTimeString()} (in about ${minutes} minute${minutes === 1 ? '' : 's'}).`,
    );
    process.exitCode = 1;
  }
}
