import { describe, expect, it } from 'vitest';
import type {
  ChangelogAuthor,
  ChangelogChange,
  ChangelogData,
  ChangelogPackage,
} from '@mui/internal-code-infra/changelog';
import generateChangelog from './changelog.mts';

const person: ChangelogAuthor = {
  login: 'octocat',
  name: null,
  association: 'team',
  isBot: false,
};

function bot(login: string): ChangelogAuthor {
  return { login, name: null, association: 'community', isBot: true };
}

function change(
  number: number,
  title: string,
  {
    labels = [],
    author = person,
    openedBy = author,
  }: { labels?: string[]; author?: ChangelogAuthor; openedBy?: ChangelogAuthor } = {},
): ChangelogChange {
  return {
    title,
    message: title,
    sha: String(number),
    url: `https://github.com/mui/material-ui/pull/${number}`,
    labels,
    isBreakingChange: labels.includes('breaking change'),
    pullRequest: { number, title, body: '', openedBy },
    author,
    createdAt: null,
    mergedAt: null,
  };
}

function pkg(name: string, version: string, changed = false): ChangelogPackage {
  return { name, version, private: false, path: name, changed };
}

function generate({
  version = '9.6.0',
  changes = [],
  packages = [],
}: {
  version?: string;
  changes?: ChangelogChange[];
  packages?: ChangelogPackage[];
}) {
  const data: ChangelogData = {
    repository: { owner: 'mui', repo: 'material-ui' },
    previous: { ref: 'v9.5.0', sha: 'a' },
    release: { ref: 'master', sha: 'b' },
    version,
    date: '2026-12-03T00:00:00.000Z',
    changes,
    reverted: [],
    packages,
  };

  return generateChangelog(data);
}

/** The lines of the section under `heading`, up to the next heading of the same level or above. */
function getSection(changelog: string, heading: string) {
  const lines = changelog.split('\n');
  const start = lines.indexOf(heading);
  if (start === -1) {
    return null;
  }

  const sameLevelOrAbove = new RegExp(`^#{1,${heading.indexOf(' ')}} `);
  const end = lines.findIndex((line, index) => index > start && sameLevelOrAbove.test(line));

  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .filter((line) => line.startsWith('- '));
}

describe('the changelog', () => {
  describe('the group of a title without prefixes', () => {
    it('is @mui/material for the `package: material-ui` label', () => {
      const changelog = generate({
        changes: [change(1, 'Fix focus restoration', { labels: ['package: material-ui'] })],
      });

      expect(getSection(changelog, '### `@mui/material@9.6.0`')).toEqual([
        '- Fix focus restoration (#1) @octocat',
      ]);
    });

    it('is @mui/system for the `package: system` label', () => {
      const changelog = generate({
        changes: [change(1, 'Fix focus restoration', { labels: ['package: system'] })],
      });

      expect(getSection(changelog, '### `@mui/system@9.6.0`')).toEqual([
        '- Fix focus restoration (#1) @octocat',
      ]);
    });

    it('is Core for an unknown package label', () => {
      const changelog = generate({
        changes: [change(1, 'Fix focus restoration', { labels: ['package: unknown'] })],
      });

      expect(getSection(changelog, '### Core')).toEqual(['- Fix focus restoration (#1) @octocat']);
    });
  });

  it('keeps the prefixes of other packages than the one of the section', () => {
    const changelog = generate({
      changes: [
        change(49728, '[material-ui][system][stack] Use CSS gap instead of sibling margins'),
      ],
    });

    expect(getSection(changelog, '### `@mui/material@9.6.0`')).toEqual([
      '- [system][stack] Use CSS gap instead of sibling margins (#49728) @octocat',
    ]);
    expect(getSection(changelog, '### `@mui/system@9.6.0`')).toBe(null);
  });

  describe('bots', () => {
    it('lists a cherry-pick that a bot opened', () => {
      const changelog = generate({
        changes: [
          change(49667, '[docs][autocomplete] Fix keyboard scrolling', {
            labels: ['docs', 'cherry-pick'],
            author: bot('code-infra-renovate[bot]'),
            openedBy: bot('github-actions[bot]'),
          }),
        ],
      });

      expect(getSection(changelog, '### Docs')).toEqual([
        '- [autocomplete] Fix keyboard scrolling (#49667) @code-infra-renovate[bot]',
      ]);
    });

    it('lists a pull request that a bot opened and someone marked for a cherry-pick', () => {
      const changelog = generate({
        changes: [
          change(49570, '[docs][autocomplete] Bump react-window and fix the demos', {
            labels: ['docs', 'dependencies', 'needs cherry-pick', 'v9.x'],
            author: bot('code-infra-renovate[bot]'),
          }),
        ],
      });

      expect(getSection(changelog, '### Docs')).toEqual([
        '- [autocomplete] Bump react-window and fix the demos (#49570) @code-infra-renovate[bot]',
      ]);
    });

    it('leaves out other pull requests that a bot opened', () => {
      const changelog = generate({
        changes: [
          change(49911, '[docs] Fix Ahrefs Site Audit issues', {
            labels: ['docs'],
            author: bot('code-infra-auditor[bot]'),
          }),
          change(2, '[docs] Fix a typo', { labels: ['docs'] }),
        ],
      });

      expect(getSection(changelog, '### Docs')).toEqual(['- Fix a typo (#2) @octocat']);
    });

    it('lists a pull request that a person opened for a bot', () => {
      const changelog = generate({
        changes: [
          change(3, '[docs] Update dependencies', {
            labels: ['docs'],
            author: bot('code-infra-renovate[bot]'),
            openedBy: person,
          }),
        ],
      });

      expect(getSection(changelog, '### Docs')).toEqual([
        '- Update dependencies (#3) @code-infra-renovate[bot]',
      ]);
    });
  });

  describe('contributors', () => {
    it('leave out bots, also when their changes are listed', () => {
      const changelog = generate({
        changes: [
          change(1, '[docs] Fix keyboard scrolling', {
            labels: ['docs', 'cherry-pick'],
            author: bot('code-infra-renovate[bot]'),
            openedBy: bot('github-actions[bot]'),
          }),
          change(2, '[docs] Fix a typo', { labels: ['docs'] }),
          change(3, '[docs] Fix a link', {
            labels: ['docs'],
            author: { login: 'Copilot', name: null, association: 'community', isBot: false },
          }),
          change(4, '[docs] Fix a heading', {
            labels: ['docs'],
            author: { ...person, login: 'helper[bot]' },
          }),
        ],
      });

      expect(getSection(changelog, '### Docs')).toHaveLength(4);
      expect(changelog).toContain('A big thanks to the 1 contributors');
      expect(changelog).toContain(
        'All contributors of this release in alphabetical order: @octocat',
      );
    });
  });

  describe('package versions', () => {
    it('are the versions in the workspace', () => {
      const changelog = generate({
        version: '9.0.0',
        changes: [change(1, '[material-ui] Fix a bug'), change(2, '[lab] Fix a bug')],
        packages: [pkg('@mui/material', '9.0.0', true), pkg('@mui/lab', '9.0.0-beta.2', true)],
      });

      expect(changelog).toContain('### `@mui/material@9.0.0`');
      expect(changelog).toContain('### `@mui/lab@9.0.0-beta.2`');
    });

    it('is the version of the release for a package missing from the workspace', () => {
      const changelog = generate({
        version: '9.6.0',
        changes: [change(1, '[lab] Fix a bug')],
      });

      expect(changelog).toContain('### `@mui/lab@9.6.0`');
    });
  });
});
