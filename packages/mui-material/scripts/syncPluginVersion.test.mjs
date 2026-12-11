import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const PACKAGE_ROOT = fileURLToPath(new URL('..', import.meta.url));

async function readJson(file) {
  return JSON.parse(await fs.readFile(path.join(PACKAGE_ROOT, file), 'utf8'));
}

describe('plugin manifests', () => {
  it.each(['.claude-plugin/plugin.json', '.codex-plugin/plugin.json'])(
    '%s has the package version',
    async (manifest) => {
      const { version } = await readJson('package.json');
      expect(
        (await readJson(manifest)).version,
        'Run `node packages/mui-material/scripts/syncPluginVersion.mjs`',
      ).toBe(version);
    },
  );
});
