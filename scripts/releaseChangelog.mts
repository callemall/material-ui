import { parseArgs } from 'node:util';
import { fetchChangelogData } from '@mui/internal-code-infra/changelog';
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

if (values.help) {
  print(HELP);
} else {
  try {
    const data = await fetchChangelogData({
      repo: REPO,
      // The renderer leaves bots out itself, to keep the cherry-picks they open.
      excludeBots: [],
      lastRelease: values.lastRelease,
      release: values.release,
    });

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
