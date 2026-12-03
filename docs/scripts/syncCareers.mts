import * as fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mapAsync } from 'es-toolkit/array';
import { kebabCase } from 'es-toolkit/string';
import * as prettier from 'prettier';
import { unified } from 'unified';
import rehypeParse from 'rehype-parse';
import rehypeRemark from 'rehype-remark';
import remarkParse from 'remark-parse';
import remarkStringify from 'remark-stringify';
import { toString as hastToString } from 'hast-util-to-string';
import { toString as mdastToString } from 'mdast-util-to-string';

const ASHBY_API_URL = 'https://api.ashbyhq.com/posting-api/job-board/MUI';
const ASHBY_UTM_SOURCE = 'ZNRrPGBkqO';
// General application linked separately in the "Next roles" section of careers.tsx.
const DREAM_JOB_ASHBY_ID = '4715d81f-d00f-42d4-a0d0-221f40f73e19';
const SENTENCE_BOUNDARY = /([.!?])[ \t]+(?=[A-Z0-9"\u201C(])/g;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STRIP_IF_EMPTY_TAGS = new Set([
  'p',
  'div',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'li',
  'blockquote',
]);

export interface Role {
  title: string;
  description: string;
  url: string;
}

export interface RoleCategory {
  title: string;
  roles: Role[];
}

export type OpenRolesData = RoleCategory[];

export interface AshbyJob {
  id: string;
  title: string;
  department?: string | null;
  team?: string | null;
  publishedAt?: string | null;
  isListed?: boolean;
  jobUrl?: string | null;
  descriptionHtml?: string | null;
}

export interface ExistingRoleFile {
  slug: string;
  content: string;
}

export interface ExistingRole {
  slug: string;
  title: string | null;
  description: string | null;
  ashbyId: string | null;
}

export interface JobMatch<
  TJob extends Pick<AshbyJob, 'id' | 'title'> = AshbyJob,
  TRole extends Pick<ExistingRole, 'ashbyId' | 'title' | 'slug'> = ExistingRole,
> {
  job: TJob;
  existing: TRole | null;
  suggestedSlug: string;
}

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: { className?: string[]; name?: unknown; content?: unknown; href?: unknown };
  children?: HastNode[];
}

interface MdastNode {
  type: string;
  depth?: number;
  ordered?: boolean;
  spread?: boolean;
  url?: string;
  value?: string;
  children?: MdastNode[];
}

export interface HtmlToMarkdownOptions {
  applyUrl?: string;
  /** Replacement link targets, such as the final URL after redirects, by original URL. */
  links?: Record<string, string>;
}

function parseHtml(html: string): HastNode {
  return unified().use(rehypeParse, { fragment: true }).parse(html) as HastNode;
}

function findElements(node: HastNode, tagName: string, found: HastNode[] = []): HastNode[] {
  if (node.type === 'element' && node.tagName === tagName) {
    found.push(node);
  }
  for (const child of node.children ?? []) {
    findElements(child, tagName, found);
  }
  return found;
}

/**
 * Lists the external links in Ashby job descriptions whose redirects should be followed. Skips
 * Ashby's own links, which the apply link handling takes care of.
 */
export function extractLinks(htmls: (string | null | undefined)[]): string[] {
  const links = new Set<string>();
  for (const html of htmls) {
    for (const node of findElements(parseHtml(html ?? ''), 'a')) {
      const url = node.properties?.href;
      if (
        typeof url === 'string' &&
        /^https?:\/\//i.test(url) &&
        !/^https?:\/\/jobs\.ashbyhq\.com\//i.test(url)
      ) {
        links.add(url);
      }
    }
  }
  return [...links].sort();
}

function getCareersPaths() {
  const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
  return {
    docsDirectory: path.resolve(currentDirectory, '..'),
    pagesDirectory: path.resolve(currentDirectory, '../pages/careers'),
    rolesDirectory: path.resolve(currentDirectory, '../data/careers'),
    openRolesPath: path.resolve(currentDirectory, '../data/careers/openRoles.json'),
    nextRolesPath: path.resolve(currentDirectory, '../data/careers/nextRoles.json'),
    redirectsPath: path.resolve(currentDirectory, '../public/_redirects'),
  };
}

// Mirrors the `MuiBrandName` Vale rule (.github/styles/MUI/MuiBrandName.yml), plus Joy UI.
const BRAND_NAMES = [
  'Material UI',
  'MUI X',
  'Base UI',
  'Joy UI',
  'MUI Base',
  'MUI System',
  'MUI Store',
  'MUI Core',
  'MUI Connect',
  'Pigment CSS',
];
const BRAND_NAME_PATTERN = new RegExp(`\\b(?:${BRAND_NAMES.join('|')})\\b`, 'gi');

function applyMuiNonBreakingSpaces(text: string): string {
  return text
    .replace(/\u00A0/g, ' ')
    .replace(/\bMUI Toolpad\b/gi, 'Toolpad')
    .replace(BRAND_NAME_PATTERN, (match) => match.replace(' ', '\u00A0'));
}

/**
 * Rehype plugin that removes empty spacer blocks (`<p></p>`, `<div>&nbsp;</div>`, empty headings)
 * emitted by Ashby's ProseMirror/Tiptap editor, strips leading/trailing `<hr>` dividers, and
 * unwraps `<u>` tags (used around link labels).
 */
function rehypeCleanAshbyHtml() {
  function transformChildren(children: HastNode[]): HastNode[] {
    const cleaned: HastNode[] = [];
    for (const child of children) {
      if (child.type === 'element') {
        if (child.tagName === 'u') {
          cleaned.push(...transformChildren(child.children ?? []));
          continue;
        }
        child.children = transformChildren(child.children ?? []);
        if (
          child.tagName &&
          STRIP_IF_EMPTY_TAGS.has(child.tagName) &&
          hastToString(child as never)
            .replace(/\u00A0/g, ' ')
            .trim() === '' &&
          !child.children.some((nested) => nested.type === 'element' && nested.tagName === 'img')
        ) {
          continue;
        }
      }
      cleaned.push(child);
    }
    return cleaned;
  }

  function isWhitespaceText(node: HastNode): boolean {
    return (
      node.type === 'text' &&
      typeof node.value === 'string' &&
      node.value.replace(/\u00A0/g, ' ').trim() === ''
    );
  }

  return (tree: HastNode) => {
    const children = transformChildren(tree.children ?? []);
    while (
      children.length > 0 &&
      (isWhitespaceText(children[0]) ||
        (children[0].type === 'element' && children[0].tagName === 'hr'))
    ) {
      children.shift();
    }
    while (
      children.length > 0 &&
      (isWhitespaceText(children[children.length - 1]) ||
        (children[children.length - 1].type === 'element' &&
          children[children.length - 1].tagName === 'hr'))
    ) {
      children.pop();
    }
    tree.children = children;
  };
}

/**
 * Remark plugin that normalizes non-breaking spaces in text nodes (applying MUI brand NBSPs),
 * puts each sentence of a paragraph on its own line, tightens list items (spread: false), and
 * inserts the `## How to apply` section.
 */
function remarkNormalizeAshbyJob({ applyUrl, links = {} }: HtmlToMarkdownOptions = {}) {
  function visitMdast(node: MdastNode, inParagraph = false) {
    if (node.type === 'link' && node.url && links[node.url]) {
      node.url = links[node.url];
    }
    if (node.type === 'text' && typeof node.value === 'string') {
      node.value = applyMuiNonBreakingSpaces(node.value);
      if (inParagraph) {
        node.value = node.value.replace(SENTENCE_BOUNDARY, '$1\n');
      }
    }
    if (node.type === 'list' || node.type === 'listItem') {
      node.spread = false;
    }
    if (Array.isArray(node.children)) {
      // Only text directly in a paragraph: a line break inside a heading or link text changes how
      // it renders.
      for (const child of node.children) {
        visitMdast(child, node.type === 'paragraph');
      }
    }
  }

  return (tree: MdastNode) => {
    visitMdast(tree);

    if (!applyUrl || !Array.isArray(tree.children)) {
      return;
    }

    const targetApplyUrl = applyUrl;
    let existingApplyLinkBlockIndex = -1;

    function normalizeExistingApplyLinks(node: MdastNode): boolean {
      let found = false;
      if (node.type === 'link' && node.url) {
        try {
          const expected = new URL(targetApplyUrl);
          const actual = new URL(node.url);
          if (actual.origin === expected.origin && actual.pathname === expected.pathname) {
            node.url = targetApplyUrl;
            found = true;
          }
        } catch {
          if (node.url === targetApplyUrl) {
            found = true;
          }
        }
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) {
          if (normalizeExistingApplyLinks(child)) {
            found = true;
          }
        }
      }
      return found;
    }

    for (const [index, child] of tree.children.entries()) {
      if (
        normalizeExistingApplyLinks(child) &&
        existingApplyLinkBlockIndex === -1 &&
        child.type === 'paragraph'
      ) {
        existingApplyLinkBlockIndex = index;
      }
    }

    const howToApplyHeading: MdastNode = {
      type: 'heading',
      depth: 2,
      children: [{ type: 'text', value: 'How to apply' }],
    };

    const howToApplyIndex = tree.children.findIndex(
      (node) =>
        node.type === 'heading' &&
        mdastToString(node as never)
          .trim()
          .toLowerCase() === 'how to apply',
    );

    if (existingApplyLinkBlockIndex !== -1) {
      if (howToApplyIndex === -1) {
        tree.children.splice(existingApplyLinkBlockIndex, 0, howToApplyHeading);
      }
      return;
    }

    const applyParagraph: MdastNode = {
      type: 'paragraph',
      children: [
        {
          type: 'link',
          url: targetApplyUrl,
          children: [{ type: 'text', value: 'Apply now for this position 📮' }],
        },
      ],
    };

    if (howToApplyIndex !== -1) {
      tree.children.splice(howToApplyIndex + 1, 0, applyParagraph);
      return;
    }

    const howToApplyNodes: MdastNode[] = [howToApplyHeading, applyParagraph];

    const insertIndex = tree.children.findIndex(
      (node) =>
        node.type === 'paragraph' &&
        mdastToString(node as never)
          .trim()
          .startsWith("Don't meet every requirement?"),
    );

    if (insertIndex !== -1) {
      tree.children.splice(insertIndex, 0, ...howToApplyNodes);
    } else {
      tree.children.push(...howToApplyNodes);
    }
  };
}

export function normalizeTitle(title: string | null | undefined): string {
  return String(title ?? '')
    .toLowerCase()
    .replace(/[\u2013\u2014]+/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Converts Ashby's job `descriptionHtml` into clean Markdown using unified/rehype/remark.
 */
export function htmlToMarkdown(
  html: string | null | undefined,
  { applyUrl, links }: HtmlToMarkdownOptions = {},
): string {
  const file = unified()
    .use(rehypeParse, { fragment: true })
    .use(rehypeCleanAshbyHtml as never)
    .use(rehypeRemark)
    .use(remarkNormalizeAshbyJob as never, { applyUrl, links })
    .use(remarkStringify, {
      bullet: '-',
      emphasis: '*',
      fences: true,
      listItemIndent: 'one',
      rule: '-',
      strong: '*',
    })
    .processSync(html ?? '');

  return String(file).trim();
}

/**
 * Builds a complete career role Markdown document from Ashby `descriptionHtml`.
 */
export function buildRoleMarkdown({
  title,
  description,
  descriptionHtml,
  applyUrl,
  links,
}: {
  title: string;
  description?: string | null;
  descriptionHtml?: string | null;
} & HtmlToMarkdownOptions): string {
  const parts = [`# ${title}`];
  if (description) {
    parts.push(`<p class="description">${description}</p>`);
  }
  const body = htmlToMarkdown(descriptionHtml, { applyUrl, links });
  if (body) {
    parts.push(body);
  }
  return `${parts.join('\n\n')}\n`;
}

function extractAshbyIdFromUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname !== 'jobs.ashbyhq.com') {
      return null;
    }
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments[0]?.toLowerCase() === 'mui' && segments[1] && UUID_PATTERN.test(segments[1])) {
      return segments[1].toLowerCase();
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Parses an existing `docs/data/careers/<slug>.md` file with remark + rehype to extract its
 * title, `<p class="description">` text, and Ashby job UUID.
 */
export function parseRoleMarkdown(markdown: string): {
  title: string | null;
  description: string | null;
  ashbyId: string | null;
} {
  const mdast = unified().use(remarkParse).parse(markdown) as MdastNode;
  let title: string | null = null;
  let description: string | null = null;
  let ashbyId: string | null = null;

  function visit(node: MdastNode) {
    if (node.type === 'heading' && node.depth === 1 && title === null) {
      title = mdastToString(node as never).trim();
    } else if (node.type === 'html' && description === null && node.value) {
      const hast = unified().use(rehypeParse, { fragment: true }).parse(node.value) as HastNode;
      for (const child of hast.children ?? []) {
        if (
          child.type === 'element' &&
          child.tagName === 'p' &&
          Array.isArray(child.properties?.className) &&
          child.properties.className.includes('description')
        ) {
          description = hastToString(child as never).trim();
          break;
        }
      }
    } else if (node.type === 'link' && ashbyId === null && node.url) {
      const id = extractAshbyIdFromUrl(node.url);
      if (id) {
        ashbyId = id;
      }
    }

    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        visit(child);
      }
    }
  }

  visit(mdast);
  return { title, description, ashbyId };
}

export function isActiveAshbyJob(
  job: Pick<AshbyJob, 'id' | 'isListed' | 'publishedAt'> | null | undefined,
  now = Date.now(),
): boolean {
  if (!job || job.isListed !== true) {
    return false;
  }
  if (!job.id || String(job.id).toLowerCase() === DREAM_JOB_ASHBY_ID) {
    return false;
  }
  if (!job.publishedAt) {
    return false;
  }
  const publishedMs = Date.parse(job.publishedAt);
  if (Number.isNaN(publishedMs) || publishedMs > now) {
    return false;
  }
  return true;
}

/**
 * Reads the summary Ashby shows in a job page's `<meta name="description">`.
 */
export function extractMetaDescription(html: string): string | null {
  const meta = findElements(parseHtml(html), 'meta').find(
    (node) => node.properties?.name === 'description',
  );
  const content = meta?.properties?.content;
  return typeof content === 'string' ? content.trim() || null : null;
}

export function matchJobs<
  TJob extends Pick<AshbyJob, 'id' | 'title'>,
  TRole extends Pick<ExistingRole, 'ashbyId' | 'title' | 'slug'>,
>(jobs: TJob[], roles: TRole[], entries: string[]): JobMatch<TJob, TRole>[] {
  const activeIds = new Set(jobs.map((job) => job.id.toLowerCase()));
  const rolesById = new Map<string, TRole>();
  for (const role of roles) {
    // The first page wins when several link to the same job, so callers control which slug a
    // role keeps by ordering `roles`.
    if (role.ashbyId && !rolesById.has(role.ashbyId)) {
      rolesById.set(role.ashbyId, role);
    }
  }
  const unmatchedJobs = jobs.filter((job) => !rolesById.has(job.id.toLowerCase()));
  const unmatchedRoles = roles.filter((role) => !role.ashbyId || !activeIds.has(role.ashbyId));
  const reserved = new Set(entries.map((entry) => path.parse(entry).name.toLowerCase()));

  return [...jobs]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((job) => {
      const byId = rolesById.get(job.id.toLowerCase());
      if (byId) {
        return { job, existing: byId, suggestedSlug: byId.slug };
      }

      const title = normalizeTitle(job.title);
      const sameTitle = (item: { title: string | null }) => normalizeTitle(item.title) === title;
      const candidates = unmatchedRoles.filter(sameTitle);
      if (title && candidates.length === 1 && unmatchedJobs.filter(sameTitle).length === 1) {
        const [existing] = candidates;
        return { job, existing, suggestedSlug: existing.slug };
      }

      // A suffix instead of the bare slug: overwriting an unrelated closed role's page would
      // lose it, and those pages are kept as templates for future roles.
      const base = kebabCase(job.title) || 'role';
      let suggestedSlug = base;
      for (let suffix = 2; reserved.has(suggestedSlug); suffix += 1) {
        suggestedSlug = `${base}-${suffix}`;
      }
      reserved.add(suggestedSlug);
      return { job, existing: null, suggestedSlug };
    });
}

export function buildRolePage(slug: string): string {
  return `import TopLayoutCareers from 'docs/src/modules/components/TopLayoutCareers';
import * as pageProps from 'docs/data/careers/${slug}.md?muiMarkdown';

export default function Page() {
  return <TopLayoutCareers {...pageProps} />;
}
`;
}

export interface SyncCareersInput {
  jobs: AshbyJob[];
  /** Ashby job page meta descriptions, by job ID. */
  descriptions: Record<string, string | null | undefined>;
  /** Final URLs after following redirects, by link URL in the Ashby descriptions. */
  links?: Record<string, string>;
  openRolesData: OpenRolesData;
  nextRolesData: OpenRolesData;
  existingRoleFiles: ExistingRoleFile[];
  entries: string[];
  now?: number;
}

export interface SyncedRole {
  title: string;
  url: string;
  category?: string;
  jobUrl?: string;
  /** Listing changes, such as `title: "Old" → "New"`. */
  changes?: string[];
}

export interface SyncCareersResult {
  openRolesData: OpenRolesData;
  nextRolesData: OpenRolesData;
  /** Files to write: `<slug>.md` in `docs/data/careers/`, `<slug>.js` in `docs/pages/careers/`. */
  pages: { file: string; content: string }[];
  /** Newly listed open roles, with `changes` empty for a new page and `['reopened']` otherwise. */
  added: SyncedRole[];
  /** Roles that stay listed. */
  kept: SyncedRole[];
  removed: SyncedRole[];
  movedFromNext: SyncedRole[];
  /** Published role page URL by Ashby job ID, for the `_redirects` rules. */
  ashbyJobs: Record<string, string>;
}

export function syncCareers({
  jobs,
  descriptions,
  links,
  openRolesData: inputOpenRoles,
  nextRolesData: inputNextRoles,
  existingRoleFiles,
  entries,
  now = Date.now(),
}: SyncCareersInput): SyncCareersResult {
  const listedUrls = new Set(
    inputOpenRoles.flatMap((category) => category.roles.map((role) => role.url)),
  );
  const isListed = (slug: string) => listedUrls.has(`/careers/${slug}/`);
  const existingRoles: ExistingRole[] = [...existingRoleFiles]
    .sort(
      (a, b) => Number(isListed(b.slug)) - Number(isListed(a.slug)) || a.slug.localeCompare(b.slug),
    )
    .map(({ slug, content }) => ({ slug, ...parseRoleMarkdown(content) }));
  const matches = matchJobs(
    jobs.filter((job) => isActiveAshbyJob(job, now)),
    existingRoles,
    entries,
  );
  const activeUrls = new Set(matches.map(({ suggestedSlug }) => `/careers/${suggestedSlug}/`));

  const removed: SyncedRole[] = [];
  const openRolesData = inputOpenRoles.map((category) => ({
    ...category,
    roles: category.roles.filter((role) => {
      if (activeUrls.has(role.url)) {
        return true;
      }
      removed.push({ title: role.title, url: role.url, category: category.title });
      return false;
    }),
  }));
  const movedFromNext: SyncedRole[] = [];
  const nextRolesData = inputNextRoles.map((category) => ({
    ...category,
    roles: category.roles.filter((role) => {
      if (!activeUrls.has(role.url)) {
        return true;
      }
      movedFromNext.push({ title: role.title, url: role.url, category: category.title });
      return false;
    }),
  }));

  const pages: SyncCareersResult['pages'] = [];
  const added: SyncedRole[] = [];
  const kept: SyncedRole[] = [];

  for (const { job, existing, suggestedSlug: slug } of matches) {
    const url = `/careers/${slug}/`;
    const jobUrl = job.jobUrl ?? `https://jobs.ashbyhq.com/MUI/${job.id}`;
    const description = descriptions[job.id] || existing?.description;
    if (!description) {
      throw new Error(
        `"${job.title}" (${jobUrl}) has no description. Set the job's description in Ashby.`,
      );
    }

    pages.push({
      file: `${slug}.md`,
      content: buildRoleMarkdown({
        title: job.title,
        description,
        descriptionHtml: job.descriptionHtml,
        links,
        applyUrl: `https://jobs.ashbyhq.com/MUI/${job.id}/application?utm_source=${ASHBY_UTM_SOURCE}`,
      }),
    });
    if (!entries.includes(`${slug}.js`)) {
      pages.push({ file: `${slug}.js`, content: buildRolePage(slug) });
    }

    const listing: Role = { title: job.title, description, url };
    const listedCategory = openRolesData.find((category) =>
      category.roles.some((role) => role.url === url),
    );
    if (listedCategory) {
      const previous = listedCategory.roles.find((role) => role.url === url)!;
      const changes = (['title', 'description'] as const)
        .filter((field) => previous[field] !== listing[field])
        .map((field) => `${field}: "${previous[field]}" → "${listing[field]}"`);
      listedCategory.roles = listedCategory.roles.map((role) =>
        role.url === url ? listing : role,
      );
      kept.push({ title: job.title, url, category: listedCategory.title, jobUrl, changes });
      continue;
    }

    const categoryTitle = job.department || job.team;
    if (!categoryTitle) {
      throw new Error(`"${job.title}" (${jobUrl}) has no department in Ashby.`);
    }
    let category = openRolesData.find(
      (item) => normalizeTitle(item.title) === normalizeTitle(categoryTitle),
    );
    if (!category) {
      category = { title: categoryTitle, roles: [] };
      openRolesData.push(category);
    }
    category.roles.push(listing);
    added.push({
      title: job.title,
      url,
      category: category.title,
      jobUrl,
      changes: existing ? ['reopened'] : [],
    });
  }

  const jobUrls = new Map<string, string>();
  for (const { job, suggestedSlug } of matches) {
    jobUrls.set(job.id.toLowerCase(), `/careers/${suggestedSlug}/`);
  }
  for (const role of existingRoles) {
    if (role.ashbyId && !jobUrls.has(role.ashbyId) && entries.includes(`${role.slug}.js`)) {
      jobUrls.set(role.ashbyId, `/careers/${role.slug}/`);
    }
  }
  const ashbyJobs = Object.fromEntries([...jobUrls].sort(([a], [b]) => a.localeCompare(b)));

  return {
    openRolesData,
    nextRolesData,
    pages,
    added,
    kept,
    removed,
    movedFromNext,
    ashbyJobs,
  };
}

export const ASHBY_REDIRECTS_START =
  '# ashby-jobs-start: generated by docs/scripts/syncCareers.mts, do not edit';
export const ASHBY_REDIRECTS_END = '# ashby-jobs-end';

/**
 * Replaces the Ashby section of `docs/public/_redirects` with one rule per job: Ashby links
 * postings to `https://mui.com/?ashby_jid=<job ID>`.
 */
export function updateAshbyRedirects(redirects: string, ashbyJobs: Record<string, string>): string {
  const start = redirects.indexOf(ASHBY_REDIRECTS_START);
  const end = redirects.indexOf(ASHBY_REDIRECTS_END);
  if (start === -1 || end < start) {
    throw new Error(
      `docs/public/_redirects needs a "${ASHBY_REDIRECTS_START}" line followed by a "${ASHBY_REDIRECTS_END}" line.`,
    );
  }
  // `!` because `/` is an existing page, which Netlify would otherwise serve instead.
  const rules = Object.entries(ashbyJobs).map(([id, url]) => `/ ashby_jid=${id} ${url} 301!\n`);
  return `${redirects.slice(0, start)}${ASHBY_REDIRECTS_START}\n${rules.join('')}${redirects.slice(end)}`;
}

export function formatSyncSummary(
  {
    added,
    kept,
    removed,
    movedFromNext,
  }: Omit<SyncCareersResult, 'openRolesData' | 'nextRolesData' | 'pages' | 'ashbyJobs'>,
  changedFiles: string[],
): string {
  const pageChanged = (role: SyncedRole) =>
    changedFiles.includes(`docs/data${role.url.replace(/\/$/, '')}.md`);
  const link = (role: SyncedRole) =>
    `[${role.title}](https://mui.com${role.url})${role.jobUrl ? ` ([Ashby](${role.jobUrl}))` : ''}`;
  const updated = kept
    .map((role) => ({
      role,
      changes: [...(role.changes ?? []), ...(pageChanged(role) ? ['role page content'] : [])],
    }))
    .filter(({ changes }) => changes.length > 0);

  const sections: [string, string[]][] = [
    [
      'Added roles',
      added.map(
        (role) =>
          `- ${link(role)} in ${role.category}${role.changes?.length ? ' (reopened, existing page reused)' : ' (new page)'}`,
      ),
    ],
    [
      'Updated roles',
      updated.map(
        ({ role, changes }) =>
          `- ${link(role)}\n${changes.map((change) => `  - ${change}`).join('\n')}`,
      ),
    ],
    [
      'Removed from open roles (pages kept)',
      removed.map((role) => `- ${role.title} in ${role.category} (\`${role.url}\`)`),
    ],
    [
      'Removed from next roles (now open)',
      movedFromNext.map((role) => `- ${role.title} (\`${role.url}\`)`),
    ],
    ['Changed files', changedFiles.map((file) => `- \`${file}\``)],
  ];
  return sections
    .filter(([, lines]) => lines.length > 0)
    .map(([title, lines]) => `### ${title}\n\n${lines.join('\n')}`)
    .join('\n\n');
}

const OPTIONAL_STRING_FIELDS = [
  'department',
  'team',
  'publishedAt',
  'jobUrl',
  'descriptionHtml',
] as const;

/**
 * Checks the shape of the Ashby job board response, so a malformed row fails with a clear error
 * instead of deep inside the sync.
 */
export function parseAshbyJobs(payload: unknown): AshbyJob[] {
  const jobs = (payload as { jobs?: unknown } | null)?.jobs;
  if (!Array.isArray(jobs)) {
    throw new Error('Ashby API response is missing a jobs array');
  }
  return jobs.map((row: unknown, index) => {
    const job = row as Record<string, unknown> | null;
    const fail = (field: string) => {
      const id = typeof job?.id === 'string' ? ` (${job.id})` : '';
      throw new Error(`Ashby job #${index}${id} has an invalid "${field}" field`);
    };
    if (typeof job !== 'object' || job === null) {
      return fail('row');
    }
    if (typeof job.id !== 'string' || !job.id) {
      fail('id');
    }
    if (typeof job.title !== 'string' || !job.title) {
      fail('title');
    }
    if (job.isListed !== undefined && typeof job.isListed !== 'boolean') {
      fail('isListed');
    }
    for (const field of OPTIONAL_STRING_FIELDS) {
      if (job[field] != null && typeof job[field] !== 'string') {
        fail(field);
      }
    }
    return job as unknown as AshbyJob;
  });
}

async function fetchOk(url: string, accept: string) {
  const response = await fetch(url, {
    headers: { Accept: accept },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    throw new Error(`Request to ${url} failed: HTTP ${response.status}`);
  }
  return response;
}

/**
 * Follows the redirects of each link. A link that fails to load keeps its original URL, so a
 * flaky site can't break the sync.
 */
async function resolveLinks(urls: string[]): Promise<Record<string, string>> {
  const resolved = await mapAsync(
    urls,
    async (url) => {
      try {
        const response = await fetch(url, {
          redirect: 'follow',
          signal: AbortSignal.timeout(30_000),
        });
        await response.body?.cancel();
        if (!response.ok) {
          console.error(`Keeping ${url}: HTTP ${response.status}`);
          return [url, url];
        }
        const final = new URL(response.url);
        // fetch drops the fragment, which points to a section of the final page.
        if (!final.hash) {
          final.hash = new URL(url).hash;
        }
        return [url, final.href];
      } catch (error) {
        console.error(`Keeping ${url}: ${(error as Error).message}`);
        return [url, url];
      }
    },
    { concurrency: 5 },
  );
  return Object.fromEntries(resolved.filter(([url, final]) => url !== final));
}

async function main() {
  const jobs = parseAshbyJobs(await (await fetchOk(ASHBY_API_URL, 'application/json')).json());
  const descriptions = Object.fromEntries(
    await mapAsync(
      jobs.filter((job) => isActiveAshbyJob(job)),
      async (job) => {
        const page = await fetchOk(
          job.jobUrl ?? `https://jobs.ashbyhq.com/MUI/${job.id}`,
          'text/html',
        );
        return [job.id, extractMetaDescription(await page.text())];
      },
      { concurrency: 5 },
    ),
  );

  const {
    docsDirectory,
    pagesDirectory,
    rolesDirectory,
    openRolesPath,
    nextRolesPath,
    redirectsPath,
  } = getCareersPaths();
  const [openRolesRaw, nextRolesRaw, redirectsRaw, pageEntries, roleEntries] = await Promise.all([
    fs.readFile(openRolesPath, 'utf8'),
    fs.readFile(nextRolesPath, 'utf8'),
    fs.readFile(redirectsPath, 'utf8'),
    fs.readdir(pagesDirectory),
    fs.readdir(rolesDirectory),
  ]);
  const roleFiles = roleEntries.filter(
    (file) => file.endsWith('.md') && file !== 'ROLE_TEMPLATE.md',
  );
  const entries = [...roleFiles, ...pageEntries.filter((file) => file.endsWith('.js'))];
  const existingRoleFiles: ExistingRoleFile[] = await mapAsync(
    roleFiles.sort(),
    async (file) => ({
      slug: file.slice(0, -3),
      content: await fs.readFile(path.join(rolesDirectory, file), 'utf8'),
    }),
    { concurrency: 5 },
  );

  const links = await resolveLinks(
    extractLinks(jobs.filter((job) => isActiveAshbyJob(job)).map((job) => job.descriptionHtml)),
  );

  const result = syncCareers({
    jobs,
    descriptions,
    links,
    openRolesData: JSON.parse(openRolesRaw),
    nextRolesData: JSON.parse(nextRolesRaw),
    existingRoleFiles,
    entries,
  });

  const outputs = [
    ...result.pages.map((page) => ({
      file: path.join(page.file.endsWith('.md') ? rolesDirectory : pagesDirectory, page.file),
      content: page.content,
    })),
    { file: openRolesPath, content: JSON.stringify(result.openRolesData, null, 2) },
    { file: nextRolesPath, content: JSON.stringify(result.nextRolesData, null, 2) },
  ];
  const changedFiles = (
    await mapAsync(outputs, async ({ file, content }) => {
      const config = await prettier.resolveConfig(file);
      const formatted = await prettier.format(content, { ...config, filepath: file });
      const current = await fs.readFile(file, 'utf8').catch(() => null);
      if (formatted === current) {
        return null;
      }
      await fs.writeFile(file, formatted, 'utf8');
      return path.relative(path.dirname(docsDirectory), file);
    })
  ).filter((file): file is string => file !== null);

  const redirects = updateAshbyRedirects(redirectsRaw, result.ashbyJobs);
  if (redirects !== redirectsRaw) {
    await fs.writeFile(redirectsPath, redirects, 'utf8');
    changedFiles.push(path.relative(path.dirname(docsDirectory), redirectsPath));
  }

  const summary = formatSyncSummary(result, changedFiles);
  if (summary) {
    process.stdout.write(`${summary}\n`);
  }
}

if (
  typeof process !== 'undefined' &&
  process.argv?.[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
