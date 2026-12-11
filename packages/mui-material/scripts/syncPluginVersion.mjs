// Keeps the plugin manifests' version in step with package.json. The marketplaces install this
// package from npm, but Claude Code doesn't read package.json for the plugin version, so the
// manifests carry it. Runs as the `version` script, which `lerna version` calls after bumping
// package.json. `syncPluginVersion.test.mjs` fails when they drift.
import fs from 'node:fs/promises';
import path from 'node:path';

const PACKAGE_ROOT = path.resolve(import.meta.dirname, '..');
const MANIFESTS = ['.claude-plugin/plugin.json', '.codex-plugin/plugin.json'];

const { version } = JSON.parse(await fs.readFile(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'));

await Promise.all(
  MANIFESTS.map(async (manifest) => {
    const manifestPath = path.join(PACKAGE_ROOT, manifest);
    const content = await fs.readFile(manifestPath, 'utf8');
    // Replace only the version, so the file keeps its formatting.
    await fs.writeFile(
      manifestPath,
      content.replace(/"version": "[^"]*"/, `"version": "${version}"`),
    );
  }),
);
