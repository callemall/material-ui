import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildRoleMarkdown,
  extractLinks,
  extractMetaDescription,
  formatSyncSummary,
  htmlToMarkdown,
  isActiveAshbyJob,
  matchJobs,
  parseAshbyJobs,
  parseRoleMarkdown,
  syncCareers,
  updateAshbyRedirects,
} from './syncCareers.mts';
import type { AshbyJob, ExistingRoleFile, OpenRolesData } from './syncCareers.mts';

describe('syncCareers', () => {
  describe('htmlToMarkdown', () => {
    it('converts Ashby ProseMirror HTML to clean Markdown and inserts How to apply', () => {
      const html = [
        '<h2>Details of the role</h2>',
        '<ul style="min-height:1.5em">',
        '<li><p style="min-height:1.5em"><strong>Location:</strong> Remote.</p></li>',
        '<li><p style="min-height:1.5em"><strong>Level:</strong> <a target="_blank" href="https://example.com/level"><u>IC4 Senior</u></a>.</p></li>',
        '</ul>',
        '<p style="min-height:1.5em"></p>',
        '<h2>The products</h2>',
        '<p style="min-height:1.5em">We build Material UI, MUI X, and Base UI.</p>',
        '<p style="min-height:1.5em">Don&#39;t meet every requirement? Apply anyway!</p>',
        '<div style="min-height:1.2em">&nbsp;</div>',
      ].join('');

      const applyUrl = 'https://jobs.ashbyhq.com/MUI/1234/application?utm_source=ZNRrPGBkqO';
      const markdown = htmlToMarkdown(html, { applyUrl });

      expect(markdown).to.equal(
        [
          '## Details of the role',
          '',
          '- **Location:** Remote.',
          '- **Level:** [IC4 Senior](https://example.com/level).',
          '',
          '## The products',
          '',
          'We build Material\u00A0UI, MUI\u00A0X, and Base\u00A0UI.',
          '',
          '## How to apply',
          '',
          `[Apply now for this position 📮](${applyUrl})`,
          '',
          "Don't meet every requirement?",
          'Apply anyway!',
        ].join('\n'),
      );
    });

    it('appends How to apply when the standard footer paragraph is absent and strips empty headings and boundary hrs', () => {
      const html =
        '<p></p><hr /><h2>Overview</h2><hr /><p>Join our team.</p><hr><h2>&nbsp;</h2><h2></h2>';
      const applyUrl = 'https://jobs.ashbyhq.com/MUI/5678/application?utm_source=ZNRrPGBkqO';

      expect(htmlToMarkdown(html, { applyUrl })).to.equal(
        [
          '## Overview',
          '',
          '---',
          '',
          'Join our team.',
          '',
          '## How to apply',
          '',
          `[Apply now for this position 📮](${applyUrl})`,
        ].join('\n'),
      );
    });

    it('inserts the application link under an existing How to apply heading when missing', () => {
      const html = '<h2>Overview</h2><p>Join us.</p><h2>How to apply</h2><p>Apply below.</p>';
      const applyUrl = 'https://jobs.ashbyhq.com/MUI/5678/application?utm_source=ZNRrPGBkqO';

      expect(htmlToMarkdown(html, { applyUrl })).to.equal(
        [
          '## Overview',
          '',
          'Join us.',
          '',
          '## How to apply',
          '',
          `[Apply now for this position 📮](${applyUrl})`,
          '',
          'Apply below.',
        ].join('\n'),
      );
    });

    it('normalizes an existing application link to include utm_source and ensures the How to apply heading exists', () => {
      const applyUrl = 'https://jobs.ashbyhq.com/MUI/5678/application?utm_source=ZNRrPGBkqO';
      const html =
        '<h2>Overview</h2><p>Join us.</p><p><a href="https://jobs.ashbyhq.com/MUI/5678/application">Apply here</a></p>';

      expect(htmlToMarkdown(html, { applyUrl })).to.equal(
        [
          '## Overview',
          '',
          'Join us.',
          '',
          '## How to apply',
          '',
          `[Apply here](${applyUrl})`,
        ].join('\n'),
      );
    });
    it('preserves mixed sections when an application link is nested inside a list', () => {
      const applyUrl = 'https://jobs.ashbyhq.com/MUI/5678/application?utm_source=ZNRrPGBkqO';
      const html =
        '<h2>Requirements</h2><ul><li><p>TypeScript</p></li><li><p>React</p></li><li><p><a href="https://jobs.ashbyhq.com/MUI/5678/application">Apply here</a></p></li></ul>';

      expect(htmlToMarkdown(html, { applyUrl })).to.equal(
        [
          '## Requirements',
          '',
          '- TypeScript',
          '- React',
          `- [Apply here](${applyUrl})`,
          '',
          '## How to apply',
          '',
          `[Apply now for this position 📮](${applyUrl})`,
        ].join('\n'),
      );
    });
  });

  describe('isActiveAshbyJob', () => {
    const now = Date.parse('2026-11-26T00:00:00.000Z');

    it('accepts listed, published jobs and filters out inactive, future, or dream jobs', () => {
      expect(
        isActiveAshbyJob(
          {
            id: '4bfd5851-6252-489d-a7b1-06a704c285a7',
            isListed: true,
            publishedAt: '2026-08-25T00:19:24.371+00:00',
          },
          now,
        ),
      ).to.equal(true);

      expect(
        isActiveAshbyJob(
          {
            id: '4bfd5851-6252-489d-a7b1-06a704c285a7',
            isListed: false,
            publishedAt: '2026-08-25T00:19:24.371+00:00',
          },
          now,
        ),
      ).to.equal(false);

      expect(
        isActiveAshbyJob(
          {
            id: '4bfd5851-6252-489d-a7b1-06a704c285a7',
            isListed: true,
            publishedAt: null,
          },
          now,
        ),
      ).to.equal(false);

      expect(
        isActiveAshbyJob(
          {
            id: '4bfd5851-6252-489d-a7b1-06a704c285a7',
            isListed: true,
            publishedAt: '2026-12-01T00:00:00.000Z',
          },
          now,
        ),
      ).to.equal(false);

      expect(
        isActiveAshbyJob(
          {
            id: '4715d81f-d00f-42d4-a0d0-221f40f73e19',
            isListed: true,
            publishedAt: '2026-08-25T00:19:24.371+00:00',
          },
          now,
        ),
      ).to.equal(false);
    });
  });

  describe('matchJobs', () => {
    it('reserves exact matches and existing page names before assigning new slugs', () => {
      const jobs = ['c', 'b', 'a'].map((id) => ({ id, title: 'Engineer' }));
      const role = { ashbyId: 'b', title: 'Engineer', slug: 'engineer' };
      const matches = matchJobs(jobs, [role], ['engineer.md', 'engineer-2.js']);
      expect(
        matches.map(({ job, existing, suggestedSlug }) => [job.id, existing, suggestedSlug]),
      ).to.deep.equal([
        ['a', null, 'engineer-3'],
        ['b', role, 'engineer'],
        ['c', null, 'engineer-4'],
      ]);
    });

    it('uses the kebab-cased title for new roles', () => {
      const jobs = [
        { id: 'a', title: 'React Engineer — MUI X Charts' },
        { id: 'b', title: 'Staff UI Engineer - Base UI' },
        { id: 'c', title: 'React Engineer (X) {Grid} [Charts]' },
      ];
      expect(matchJobs(jobs, [], []).map((match) => match.suggestedSlug)).to.deep.equal([
        'react-engineer-mui-x-charts',
        'staff-ui-engineer-base-ui',
        'react-engineer-x-grid-charts',
      ]);
    });

    it('uses a title fallback only for an unambiguous remaining pair', () => {
      const job = { id: 'new', title: 'Engineer' };
      const role = { ashbyId: 'old', title: job.title, slug: 'previous' };
      expect(matchJobs([job], [role], ['previous.md'])[0].existing).to.equal(role);
      expect(matchJobs([job, { ...job, id: 'second' }], [role], [])[0].existing).to.equal(null);
      expect(matchJobs([job], [role, { ...role, slug: 'other' }], [])[0].existing).to.equal(null);
    });
  });

  describe('parseRoleMarkdown', () => {
    it('extracts title, description, and Ashby UUID from role Markdown', () => {
      const markdown = [
        '# Operations Engineer',
        '',
        '<p class="description">Help us reach operational excellence using engineering skills.</p>',
        '',
        '## How to apply',
        '',
        '[Apply now for this position 📮](https://jobs.ashbyhq.com/MUI/4bfd5851-6252-489d-a7b1-06a704c285a7/application?utm_source=ZNRrPGBkqO)',
      ].join('\n');

      expect(parseRoleMarkdown(markdown)).to.deep.equal({
        title: 'Operations Engineer',
        description: 'Help us reach operational excellence using engineering skills.',
        ashbyId: '4bfd5851-6252-489d-a7b1-06a704c285a7',
      });
    });
  });

  describe('buildRoleMarkdown', () => {
    it('builds complete Markdown with title, description, body, and apply link', () => {
      const generated = buildRoleMarkdown({
        title: 'Operations Engineer',
        description: 'Help us reach operational excellence.',
        descriptionHtml: '<h2>The culture</h2><p>Remote and async.</p>',
        applyUrl: 'https://jobs.ashbyhq.com/MUI/1234/application?utm_source=ZNRrPGBkqO',
      });

      expect(generated).to.equal(
        [
          '# Operations Engineer',
          '',
          '<p class="description">Help us reach operational excellence.</p>',
          '',
          '## The culture',
          '',
          'Remote and async.',
          '',
          '## How to apply',
          '',
          '[Apply now for this position 📮](https://jobs.ashbyhq.com/MUI/1234/application?utm_source=ZNRrPGBkqO)',
          '',
        ].join('\n'),
      );
    });
  });

  describe('links', () => {
    it('lists external links once, skipping Ashby and non-HTTP links', () => {
      expect(
        extractLinks([
          '<a href="https://b.example/x?a=1&amp;b=2">B</a><a href="mailto:jobs@mui.com">Mail</a>',
          '<a href="https://jobs.ashbyhq.com/MUI/1/application">Apply</a><a href=\'https://a.example/\'>A</a>',
          null,
          '<a href="https://a.example/">A again</a>',
        ]),
      ).to.deep.equal(['https://a.example/', 'https://b.example/x?a=1&b=2']);
    });

    it('replaces link targets with their resolved URLs', () => {
      expect(
        htmlToMarkdown('<p>See <a href="https://old.example/page">the page</a>.</p>', {
          links: { 'https://old.example/page': 'https://new.example/page#section' },
        }),
      ).to.equal('See [the page](https://new.example/page#section).');
    });
  });

  describe('brand names', () => {
    it('applies non-breaking spaces from the MuiBrandName Vale rule, ignoring case', () => {
      expect(
        htmlToMarkdown(
          '<p>We build Material UI, MUI X, base ui, Joy UI, MUI System, MUI Store, MUI Core, MUI Base, MUI Connect, Pigment CSS, and MUI Toolpad, not Material UIs.</p>',
        ),
      ).to.equal(
        'We build Material\u00A0UI, MUI\u00A0X, base\u00A0ui, Joy\u00A0UI, MUI\u00A0System, MUI\u00A0Store, MUI\u00A0Core, MUI\u00A0Base, MUI\u00A0Connect, Pigment\u00A0CSS, and Toolpad, not Material UIs.',
      );
    });
  });

  describe('parseAshbyJobs', () => {
    const valid = { id: 'abc', title: 'Engineer', isListed: true, publishedAt: '2026-01-01' };

    it('accepts well-formed rows', () => {
      expect(parseAshbyJobs({ jobs: [valid, { ...valid, department: null }] })).to.have.length(2);
    });

    it('rejects malformed responses and rows, naming the row and field', () => {
      expect(() => parseAshbyJobs({})).to.throw('missing a jobs array');
      expect(() => parseAshbyJobs({ jobs: [valid, { ...valid, id: 123 }] })).to.throw(
        'Ashby job #1 has an invalid "id" field',
      );
      expect(() => parseAshbyJobs({ jobs: [{ ...valid, isListed: 'yes' }] })).to.throw(
        'Ashby job #0 (abc) has an invalid "isListed" field',
      );
      expect(() => parseAshbyJobs({ jobs: [{ ...valid, descriptionHtml: {} }] })).to.throw(
        'Ashby job #0 (abc) has an invalid "descriptionHtml" field',
      );
      expect(() => parseAshbyJobs({ jobs: [null] })).to.throw('Ashby job #0 has an invalid "row"');
    });
  });

  describe('updateAshbyRedirects', () => {
    const start = '# ashby-jobs-start: generated by docs/scripts/syncCareers.mts, do not edit';

    it('replaces only the Ashby section', () => {
      const redirects = [
        '/a /b 301',
        start,
        '/ ashby_jid=old /careers/old/ 301!',
        '# ashby-jobs-end',
        '/c /d 301',
        '',
      ].join('\n');

      expect(
        updateAshbyRedirects(redirects, { abc: '/careers/ops/', def: '/careers/design/' }),
      ).to.equal(
        [
          '/a /b 301',
          start,
          '/ ashby_jid=abc /careers/ops/ 301!',
          '/ ashby_jid=def /careers/design/ 301!',
          '# ashby-jobs-end',
          '/c /d 301',
          '',
        ].join('\n'),
      );
    });

    it('fails without the markers', () => {
      expect(() => updateAshbyRedirects('/a /b 301\n', {})).to.throw('ashby-jobs-start');
    });
  });

  describe('sentence line breaks', () => {
    it('puts each paragraph sentence on its own line but leaves headings and links intact', () => {
      const html =
        '<h2>Who we are. What we do</h2><p>First sentence. Second one! See <a href="https://example.com">our page. Really</a>. Third.</p><ul><li><p>One. Two.</p></li></ul>';

      expect(htmlToMarkdown(html)).to.equal(
        [
          '## Who we are. What we do',
          '',
          'First sentence.',
          'Second one!',
          'See [our page. Really](https://example.com).',
          'Third.',
          '',
          '- One.',
          '  Two.',
        ].join('\n'),
      );
    });
  });

  describe('extractMetaDescription', () => {
    it('reads and decodes the meta description', () => {
      expect(
        extractMetaDescription(
          `<head><meta property="og:description" content="OG." /><meta name="description" content="  Help us &amp; them &#39;now&#x27;.  " /></head>`,
        ),
      ).to.equal("Help us & them 'now'.");
      expect(
        extractMetaDescription('<head><meta property="og:description" content="OG." /></head>'),
      ).to.equal(null);
      expect(extractMetaDescription('<meta name="description" content="" />')).to.equal(null);
      expect(
        extractMetaDescription('<meta name="description" content="Role &#1114112; &#0; ok" />'),
      ).to.equal('Role \uFFFD \uFFFD ok');
    });
  });

  describe('syncCareers', () => {
    const now = Date.parse('2026-11-26T00:00:00.000Z');
    const publishedAt = '2026-08-25T00:00:00.000Z';
    const operationsId = '4bfd5851-6252-489d-a7b1-06a704c285a7';
    const operationsPage: ExistingRoleFile = {
      slug: 'operations-engineer',
      content: [
        '# Operations Engineer',
        '',
        '<p class="description">Old description.</p>',
        '',
        `[Apply](https://jobs.ashbyhq.com/MUI/${operationsId}/application)`,
        '',
      ].join('\n'),
    };
    const operationsJob: AshbyJob = {
      id: operationsId,
      title: 'Operations Engineer',
      department: 'Operations',
      isListed: true,
      publishedAt,
      descriptionHtml: '<p>Join us. It is fun.</p>',
    };

    function run(
      jobs: AshbyJob[],
      openRolesData: OpenRolesData,
      nextRolesData: OpenRolesData = [],
      descriptions: Record<string, string | null> = {},
    ) {
      return syncCareers({
        now,
        jobs,
        descriptions,
        openRolesData,
        nextRolesData,
        existingRoleFiles: [
          operationsPage,
          { slug: 'designer', content: '# Designer — Old\n\n<p class="description">Old.</p>\n' },
        ],
        entries: ['operations-engineer.md', 'operations-engineer.js', 'designer.md', 'designer.js'],
      });
    }

    it('regenerates matched role pages with the Ashby description', () => {
      const result = run(
        [operationsJob],
        [
          {
            title: 'Operations',
            roles: [
              {
                title: 'Operations Engineer',
                description: 'Old description.',
                url: '/careers/operations-engineer/',
              },
            ],
          },
        ],
        [],
        { [operationsId]: 'Help us reach operational excellence.' },
      );

      expect(result.pages).to.deep.equal([
        {
          file: 'operations-engineer.md',
          content: [
            '# Operations Engineer',
            '',
            '<p class="description">Help us reach operational excellence.</p>',
            '',
            'Join us.',
            'It is fun.',
            '',
            '## How to apply',
            '',
            `[Apply now for this position 📮](https://jobs.ashbyhq.com/MUI/${operationsId}/application?utm_source=ZNRrPGBkqO)`,
            '',
          ].join('\n'),
        },
      ]);
      expect(result.openRolesData[0].roles[0].description).to.equal(
        'Help us reach operational excellence.',
      );
      expect(result.added).to.deep.equal([]);
      expect(result.removed).to.deep.equal([]);
      expect(
        formatSyncSummary(result, ['docs/data/careers/operations-engineer.md']).split('\n'),
      ).to.deep.equal([
        '### Updated roles',
        '',
        `- [Operations Engineer](https://mui.com/careers/operations-engineer/) ([Ashby](https://jobs.ashbyhq.com/MUI/${operationsId}))`,
        '  - description: "Old description." → "Help us reach operational excellence."',
        '  - role page content',
        '',
        '### Changed files',
        '',
        '- `docs/data/careers/operations-engineer.md`',
      ]);
    });

    it('keeps the slug when the role is renamed on Ashby', () => {
      const listing = {
        title: 'Operations Engineer',
        description: 'Old description.',
        url: '/careers/operations-engineer/',
      };
      const result = run(
        [{ ...operationsJob, title: 'Senior Operations Engineer' }],
        [{ title: 'Operations', roles: [listing] }],
      );

      expect(result.pages.map((page) => page.file)).to.deep.equal(['operations-engineer.md']);
      expect(result.pages[0].content).to.match(/^# Senior Operations Engineer\n/);
      expect(result.openRolesData).to.deep.equal([
        { title: 'Operations', roles: [{ ...listing, title: 'Senior Operations Engineer' }] },
      ]);
      expect(result.added).to.deep.equal([]);
      expect(result.removed).to.deep.equal([]);
      expect(result.kept[0].changes).to.deep.equal([
        'title: "Operations Engineer" → "Senior Operations Engineer"',
      ]);
    });

    it('keeps the listed slug when several pages link to the same Ashby job', () => {
      const result = syncCareers({
        now,
        jobs: [operationsJob],
        descriptions: {},
        openRolesData: [
          {
            title: 'Operations',
            roles: [{ title: 'Operations Engineer', description: 'Old.', url: '/careers/ops/' }],
          },
        ],
        nextRolesData: [],
        existingRoleFiles: [
          { ...operationsPage, slug: 'ops' },
          { ...operationsPage, slug: 'zz-operations' },
        ],
        entries: ['ops.md', 'ops.js', 'zz-operations.md'],
      });

      expect(result.pages.map((page) => page.file)).to.deep.equal(['ops.md']);
      expect(result.ashbyJobs).to.deep.equal({ [operationsId]: '/careers/ops/' });
      expect(result.removed).to.deep.equal([]);
    });

    it('keeps the existing description when Ashby has none', () => {
      const result = run([operationsJob], []);
      expect(result.pages[0].content).to.contain('<p class="description">Old description.</p>');
    });

    it('adds new roles, creates categories, and unlists closed roles while keeping their pages', () => {
      const designerId = '11111111-2222-4333-8444-555555555555';
      const legalId = '66666666-7777-4888-8999-000000000000';
      const result = run(
        [
          { ...operationsJob, isListed: false },
          {
            id: designerId,
            title: 'Designer',
            department: 'design',
            isListed: true,
            publishedAt,
            descriptionHtml: '<p>Draw.</p>',
          },
          {
            id: legalId,
            title: 'Legal Counsel',
            department: 'Legal',
            isListed: true,
            publishedAt,
            jobUrl: `https://jobs.ashbyhq.com/MUI/${legalId}`,
            descriptionHtml: '<p>Read contracts.</p>',
          },
        ],
        [
          { title: 'Design', roles: [] },
          {
            title: 'Operations',
            roles: [
              {
                title: 'Operations Engineer',
                description: 'Old description.',
                url: '/careers/operations-engineer/',
              },
            ],
          },
        ],
        [
          {
            title: 'Legal',
            roles: [
              { title: 'Legal Counsel', description: 'Soon.', url: '/careers/legal-counsel/' },
            ],
          },
        ],
        { [designerId]: 'Design things.', [legalId]: 'Keep us compliant.' },
      );

      expect(result.openRolesData).to.deep.equal([
        {
          title: 'Design',
          roles: [
            { title: 'Designer', description: 'Design things.', url: '/careers/designer-2/' },
          ],
        },
        { title: 'Operations', roles: [] },
        {
          title: 'Legal',
          roles: [
            {
              title: 'Legal Counsel',
              description: 'Keep us compliant.',
              url: '/careers/legal-counsel/',
            },
          ],
        },
      ]);
      expect(result.nextRolesData).to.deep.equal([{ title: 'Legal', roles: [] }]);
      expect(result.ashbyJobs).to.deep.equal({
        [designerId]: '/careers/designer-2/',
        [operationsId]: '/careers/operations-engineer/',
        [legalId]: '/careers/legal-counsel/',
      });
      expect(result.pages.map((page) => page.file)).to.deep.equal([
        'designer-2.md',
        'designer-2.js',
        'legal-counsel.md',
        'legal-counsel.js',
      ]);
      expect(result.pages[1].content).to.contain(
        "import * as pageProps from 'docs/data/careers/designer-2.md?muiMarkdown';",
      );
      expect(
        formatSyncSummary(result, ['docs/data/careers/openRoles.json']).split('\n'),
      ).to.deep.equal([
        '### Added roles',
        '',
        `- [Designer](https://mui.com/careers/designer-2/) ([Ashby](https://jobs.ashbyhq.com/MUI/${designerId})) in Design (new page)`,
        `- [Legal Counsel](https://mui.com/careers/legal-counsel/) ([Ashby](https://jobs.ashbyhq.com/MUI/${legalId})) in Legal (new page)`,
        '',
        '### Removed from open roles (pages kept)',
        '',
        '- Operations Engineer in Operations (`/careers/operations-engineer/`)',
        '',
        '### Removed from next roles (now open)',
        '',
        '- Legal Counsel (`/careers/legal-counsel/`)',
        '',
        '### Changed files',
        '',
        '- `docs/data/careers/openRoles.json`',
      ]);
    });

    it('produces no changes when a role added by an open sync PR closes again', () => {
      const masterOpenRoles: OpenRolesData = [{ title: 'Legal', roles: [] }];
      const legalJob: AshbyJob = {
        id: '66666666-7777-4888-8999-000000000000',
        title: 'Legal Counsel',
        department: 'Legal',
        isListed: true,
        publishedAt,
        descriptionHtml: '<p>Read contracts.</p>',
      };

      const opened = run([legalJob], masterOpenRoles, [], { [legalJob.id]: 'Keep us compliant.' });
      expect(opened.added.map((role) => role.url)).to.deep.equal(['/careers/legal-counsel/']);

      // The next run starts from master again, where the role was never added.
      const closed = run([], masterOpenRoles);
      expect(closed.openRolesData).to.deep.equal(masterOpenRoles);
      expect(closed.pages).to.deep.equal([]);
      expect(closed.added).to.deep.equal([]);
      expect(closed.removed).to.deep.equal([]);
    });

    it('fails when a new role has no description or department', () => {
      const job: AshbyJob = { ...operationsJob, id: 'new', title: 'New Role' };
      expect(() => run([job], [])).to.throw('has no description');
      expect(() => run([{ ...job, department: null }], [], [], { new: 'Description.' })).to.throw(
        'has no department',
      );
    });
  });

  describe('syncCareersPullRequest.sh', () => {
    const script = path.join(import.meta.dirname, 'syncCareersPullRequest.sh');

    function runScript({
      status,
      openPr,
    }: {
      status: { code: number; output: string };
      openPr: string;
    }) {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-careers-pr-'));
      const log = path.join(dir, 'calls.log');
      const stub = (name: string, body: string) => {
        const file = path.join(dir, name);
        fs.writeFileSync(file, `#!/usr/bin/env bash\necho "${name} $*" >> "${log}"\n${body}\n`);
        fs.chmodSync(file, 0o755);
      };
      stub(
        'git',
        `if [ "$1" = status ]; then printf '%s' '${status.output}'; exit ${status.code}; fi`,
      );
      stub('gh', `if [ "$1 $2" = "pr list" ]; then echo '${openPr}'; fi`);
      const result = spawnSync('bash', [script], {
        cwd: dir,
        env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, SYNC_SUMMARY: 'Summary' },
        encoding: 'utf8',
      });
      const calls = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n') : [];
      fs.rmSync(dir, { recursive: true, force: true });
      return { code: result.status, calls };
    }

    it('closes the open sync PR when the sync produced no changes', () => {
      const { code, calls } = runScript({ status: { code: 0, output: '' }, openPr: '42' });
      expect(code).to.equal(0);
      expect(calls).to.include(
        'gh pr close 42 --delete-branch --comment Closing: master already matches the Ashby job board.',
      );
      expect(calls.some((call) => call.startsWith('git push'))).to.equal(false);
    });

    it('stops without closing or pushing when git status fails', () => {
      const { code, calls } = runScript({ status: { code: 128, output: '' }, openPr: '42' });
      expect(code).not.to.equal(0);
      expect(calls.some((call) => call.startsWith('gh pr close'))).to.equal(false);
      expect(calls.some((call) => call.startsWith('git push'))).to.equal(false);
    });

    it('pushes and updates the open sync PR when files changed', () => {
      const { code, calls } = runScript({
        status: { code: 0, output: ' M docs/data/careers/openRoles.json' },
        openPr: '42',
      });
      expect(code).to.equal(0);
      expect(calls).to.include('git push --force origin cherry-pick-sync-careers');
      expect(calls.some((call) => call.startsWith('gh pr edit 42'))).to.equal(true);
      expect(calls.some((call) => call.startsWith('gh pr close'))).to.equal(false);
    });
  });
});
