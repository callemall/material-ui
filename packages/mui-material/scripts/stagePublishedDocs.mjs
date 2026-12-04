/* eslint-disable no-console */
import fs from 'node:fs/promises';
import path from 'node:path';

const PACKAGE_ROOT = path.resolve(import.meta.dirname, '..');
const DOCS_PUBLIC = path.resolve(PACKAGE_ROOT, '../../docs/public');
const STAGE_DIR = path.join(PACKAGE_ROOT, 'published-docs');

// The package is also a Claude Code and Codex plugin: both marketplaces install it from npm, so the
// plugin is the released package. The version lets them detect updates; without it Claude Code
// reports `unknown`. Staged under names without a leading dot, which the build's copy globs skip.
const { version } = JSON.parse(await fs.readFile(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'));
for (const agent of ['claude', 'codex']) {
  const stageDir = path.join(PACKAGE_ROOT, `published-${agent}-plugin`);
  await fs.rm(stageDir, { recursive: true, force: true });
  await fs.mkdir(stageDir);
  const manifest = JSON.parse(
    await fs.readFile(path.join(PACKAGE_ROOT, `.${agent}-plugin/plugin.json`), 'utf8'),
  );
  await fs.writeFile(
    path.join(stageDir, 'plugin.json'),
    `${JSON.stringify({ ...manifest, version }, null, 2)}\n`,
  );
}

if (!process.env.MUI_PUBLISH_DOCS) {
  console.log('[stage-docs] MUI_PUBLISH_DOCS not set, skipping docs staging.');
  process.exit(0);
}

await fs.rm(STAGE_DIR, { recursive: true, force: true });

let count = 0;
for await (const entry of fs.glob('material-ui/**/*.md', { cwd: DOCS_PUBLIC })) {
  const src = path.join(DOCS_PUBLIC, entry);
  const dst = path.join(STAGE_DIR, entry);
  await fs.mkdir(path.dirname(dst), { recursive: true });
  await fs.copyFile(src, dst);
  count += 1;
}

if (count === 0) {
  throw new Error(
    'No markdown files found in docs/public/material-ui/. Run "pnpm docs:llms:build" first.',
  );
}

console.log(`[stage-docs] Staged ${count} markdown files into published-docs/.`);
