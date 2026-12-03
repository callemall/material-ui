import { readdirSync } from 'node:fs';
import {
  bulletList,
  creditAuthors,
  formatAuthor,
  formatReference,
  formatSubHeader,
  groupBy,
  joinBlocks,
  joinWords,
  labelValues,
  matchPrefix,
  parseTitle,
  section,
} from '@mui/internal-code-infra/changelog';
import type {
  ChangelogChange,
  ChangelogData,
  ChangelogPackage,
} from '@mui/internal-code-infra/changelog';

const MATERIAL = '@mui/material';
const LAB = '@mui/lab';
const SYSTEM = '@mui/system';
const DOCS = 'Docs';
const CORE = 'Core';

const RELEASE_LABEL = 'release';
const CHERRY_PICK_LABEL = 'cherry-pick';
const BREAKING_LABEL = 'breaking change';
const DOCS_LABEL = 'docs';
const PACKAGE_LABEL = 'package';

/** In the order of the changelog. */
const PACKAGES = [
  MATERIAL,
  '@mui/icons-material',
  SYSTEM,
  '@mui/utils',
  '@mui/types',
  LAB,
  '@mui/codemod',
  '@mui/material-nextjs',
  '@mui/styled-engine',
  '@mui/styled-engine-sc',
  '@mui/private-theming',
  '@mui/material-pigment-css',
  '@mui/stylis-plugin-rtl',
  '@mui/envinfo',
];

/** Title prefixes that name a package, besides its name without `@mui/`. */
const PACKAGE_PREFIXES = new Map([
  ...PACKAGES.map((name) => [name.slice('@mui/'.length), name] as const),
  ['material-ui', MATERIAL],
  ['icons', '@mui/icons-material'],
]);

const WEBSITE_PREFIX = 'website';
const DOCS_PREFIXES = ['docs', 'examples', 'legal'];

// `[material]` is for the internals of the package, like its conversion to TypeScript.
const CORE_PREFIXES = [
  'code-infra',
  'docs-infra',
  'core-docs',
  'core',
  'ci',
  'infra',
  'pnpm',
  'test',
  'internal',
  'blog',
  'agents',
  'material',
];

const BRANCH_PREFIX = /^v\d+(\.x)?$/;

/** The packages with components, in the order a component is looked up. */
const COMPONENT_PACKAGES = [MATERIAL, LAB, SYSTEM].map((name) => ({
  name,
  components: readdirSync(
    new URL(`../packages/mui-${name.slice('@mui/'.length)}/src/`, import.meta.url),
    {
      withFileTypes: true,
    },
  )
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name),
}));

const PRERELEASE_NUMBER = /(\d+)$/;
const MAJOR_PRERELEASE = /^\d+\.0\.0-/;

function getComponentPackage(prefix: string) {
  return COMPONENT_PACKAGES.find(({ components }) => matchPrefix(prefix, components))?.name;
}

function getPackagePrefix(prefix: string) {
  const known = matchPrefix(prefix, PACKAGE_PREFIXES.keys());

  return known && PACKAGE_PREFIXES.get(known);
}

/** The group of a change: a package, Docs or Core. */
function getGroup({ title, labels }: ChangelogChange) {
  const [first] = parseTitle(title).prefixes;

  if (!first) {
    if (labels.includes(DOCS_LABEL)) {
      return DOCS;
    }

    return labelValues(labels, PACKAGE_LABEL).map(getPackagePrefix).find(Boolean) ?? CORE;
  }

  if (matchPrefix(first, DOCS_PREFIXES)) {
    return DOCS;
  }

  if (matchPrefix(first, CORE_PREFIXES) || BRANCH_PREFIX.test(first)) {
    return CORE;
  }

  return getPackagePrefix(first) ?? getComponentPackage(first) ?? MATERIAL;
}

/** Without bot pull requests, but with the cherry-picks that bots open. */
function isListed({ title, labels, pullRequest }: ChangelogChange) {
  const [first] = parseTitle(title).prefixes;

  return (
    !labels.includes(RELEASE_LABEL) &&
    !(first && matchPrefix(first, [WEBSITE_PREFIX])) &&
    (labels.includes(CHERRY_PICK_LABEL) || !pullRequest?.openedBy?.isBot)
  );
}

/**
 * The prefixes to show: without the ones naming the group or a release branch, lowercase and
 * without spaces.
 */
function formatPrefixes(title: string, group: string) {
  const shown = parseTitle(title).prefixes.filter((prefix) => {
    if (BRANCH_PREFIX.test(prefix)) {
      return false;
    }

    if (group === DOCS) {
      return !matchPrefix(prefix, DOCS_PREFIXES);
    }

    return getPackagePrefix(prefix) !== group;
  });

  const formatted = new Set(shown.map((prefix) => prefix.toLowerCase().replace(/\s+/g, '')));

  return Array.from(formatted, (prefix) => `[${prefix}]`).join('');
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function renderEntry(change: ChangelogChange, prefixes: string) {
  return joinWords(
    prefixes,
    capitalize(parseTitle(change.title).text),
    `(${formatReference(change)})`,
    formatAuthor(change.author),
  );
}

function getSortKey(text: string) {
  return text.replace(/`/g, '').toUpperCase();
}

function compareKeys(a: string, b: string) {
  if (a === b) {
    return 0;
  }

  return a < b ? -1 : 1;
}

/**
 * By prefixes, then by text, as editors sort: case and backticks don't matter, and a change
 * without prefixes comes first.
 */
function renderList(changes: ChangelogChange[], group: string) {
  const entries = changes.map((change) => ({
    change,
    prefixes: formatPrefixes(change.title, group),
    text: getSortKey(parseTitle(change.title).text),
  }));

  entries.sort((a, b) => compareKeys(a.prefixes, b.prefixes) || compareKeys(a.text, b.text));

  return bulletList(entries.map(({ change, prefixes }) => renderEntry(change, prefixes)));
}

/**
 * The version of a package in this release. Before `pnpm release:version`, a package is still at
 * the last release: it gets the version of the repository, or `@mui/lab` its next prerelease, as
 * it has prereleases of its own.
 */
function getVersion(pkg: ChangelogPackage | undefined, version: string) {
  if (!pkg?.version) {
    return version;
  }

  if (pkg.changed) {
    return pkg.version;
  }

  const [major] = version.split('.');
  // Other packages can be at a prerelease too, before the stable release of a major.
  const ownPrerelease = pkg.name === LAB && pkg.version.includes('-') && !version.includes('-');

  if (!ownPrerelease || !pkg.version.startsWith(`${major}.`)) {
    return version;
  }

  return pkg.version.replace(PRERELEASE_NUMBER, (number) => String(Number(number) + 1));
}

function renderPackage(name: string, changes: ChangelogChange[], data: ChangelogData) {
  const pkg = data.packages.find((candidate) => candidate.name === name);
  const heading = `### \`${name}@${getVersion(pkg, data.version)}\``;
  const breaking = changes.filter(({ labels }) => labels.includes(BREAKING_LABEL));

  // Breaking changes are told apart in the prereleases of a major only, as editors did.
  if (!MAJOR_PRERELEASE.test(data.version) || breaking.length === 0) {
    return section(heading, renderList(changes, name));
  }

  return section(
    heading,
    section('#### Breaking Changes', renderList(breaking, name)),
    section(
      '#### Changes',
      renderList(
        changes.filter((change) => !breaking.includes(change)),
        name,
      ),
    ),
  );
}

function getContributors(changes: ChangelogChange[]) {
  return creditAuthors(changes.filter(({ author }) => !author?.isBot)).all.map(formatAuthor);
}

export default function renderChangelog(data: ChangelogData) {
  const listed = data.changes.filter(isListed);
  const groups = groupBy(listed, getGroup);
  const contributors = getContributors(listed);

  return joinBlocks(
    `## ${data.version}`,
    formatSubHeader(data),
    `A big thanks to the ${contributors.length} contributors who made this release possible. Here are some highlights ✨:`,
    'TODO INSERT HIGHLIGHTS',
    PACKAGES.map((name) => groups.has(name) && renderPackage(name, groups.get(name) ?? [], data)),
    [DOCS, CORE].map((heading) =>
      section(`### ${heading}`, renderList(groups.get(heading) ?? [], heading)),
    ),
    `All contributors of this release in alphabetical order: ${contributors.join(', ')}`,
  );
}
