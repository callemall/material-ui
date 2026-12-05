import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

const DOCS_DATA = path.resolve(import.meta.dirname, '../../../data');

function walk(dir: string, visit: (file: string) => void) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, visit);
    } else {
      visit(full);
    }
  }
}

const markdownFiles: string[] = [];
const demoIndexFiles: string[] = [];
walk(DOCS_DATA, (file) => {
  if (file.endsWith('.md')) {
    markdownFiles.push(file);
  } else if (/\/demos\/[^/]+\/index\.ts$/.test(file)) {
    demoIndexFiles.push(file);
  }
});

const COMPONENT_REFERENCE = /"component":\s*"file:\/\/([^"]+)"/g;

const referencedFiles = new Map<string, string>();
for (const markdownFile of markdownFiles) {
  for (const match of fs.readFileSync(markdownFile, 'utf8').matchAll(COMPONENT_REFERENCE)) {
    referencedFiles.set(path.resolve(path.dirname(markdownFile), match[1]), markdownFile);
  }
}

const relative = (file: string) => path.relative(DOCS_DATA, file);

// New demos must be authored in TypeScript. Do not add entries here.
const LEGACY_JAVASCRIPT_DEMOS = new Set([
  'material/components/badges/demos/alignment',
  'material/components/chips/demos/playground',
  'material/components/material-icons/demos/search-icons',
  'material/components/popover/demos/anchor-playground',
  'material/components/popper/demos/scroll-playground',
  'material/customization/color/demos/color',
  'material/customization/color/demos/tool',
  'material/customization/creating-themed-components/demos/stat-component',
  'material/customization/creating-themed-components/demos/stat-slots',
  'material/customization/dark-mode/demos/dark-theme',
  'material/customization/default-theme/demos/default-theme',
  'material/customization/density/demos/tool',
  'material/customization/palette/demos/high-contrast-tokens',
  'material/customization/palette/demos/intentions',
  'material/customization/shadow-dom/demos/demo-no-snap',
  'material/customization/typography/demos/responsive-font-sizes-chart',
  'material/getting-started/supported-components/demos/material-ui-components',
  'material/getting-started/versions/demos/latest',
  'material/getting-started/versions/demos/released',
  'system/components/grid/demos/custom-breakpoints',
]);

describe('docs demos', () => {
  it('finds demos to check', () => {
    expect(demoIndexFiles.length).to.be.greaterThan(100);
  });

  it('resolves every `file://` demo reference in markdown to an existing file', () => {
    const broken = [...referencedFiles]
      .filter(([file]) => !fs.existsSync(file))
      .map(([file, markdownFile]) => `${relative(markdownFile)} -> ${relative(file)}`);
    expect(broken).to.deep.equal([]);
  });

  it('references every demo folder from a markdown page', () => {
    const orphans = demoIndexFiles.filter((file) => !referencedFiles.has(file)).map(relative);
    expect(orphans).to.deep.equal([]);
  });

  it('gives every demo folder a client.ts that creates the demo client boundary', () => {
    const invalid = demoIndexFiles
      .map((indexFile) => path.join(path.dirname(indexFile), 'client.ts'))
      .filter((clientFile) => {
        if (!fs.existsSync(clientFile)) {
          return true;
        }
        const source = fs.readFileSync(clientFile, 'utf8');
        return !(
          source.startsWith("'use client';") &&
          source.includes(
            "import { createDemoClient } from '@mui/internal-core-docs/utils/createDemoClient';",
          ) &&
          source.includes('createDemoClient(import.meta.url)') &&
          source.includes('export default')
        );
      })
      .map(relative);
    expect(invalid).to.deep.equal([]);
  });

  it('wires every demo index.ts through createDemo with its ClientProvider and a TypeScript component', () => {
    const invalid = demoIndexFiles
      .filter((indexFile) => {
        const source = fs.readFileSync(indexFile, 'utf8');
        const extension = LEGACY_JAVASCRIPT_DEMOS.has(relative(path.dirname(indexFile)))
          ? 'js'
          : 'tsx';
        const componentImports = [...source.matchAll(/^import (\w+) from '\.\/(\w+)';$/gm)]
          .filter(([, , file]) => file !== 'client')
          .map(([, , file]) => path.join(path.dirname(indexFile), `${file}.${extension}`));
        return !(
          source.includes(
            "import { createDemo } from '@mui/internal-core-docs/utils/createDemo';",
          ) &&
          source.includes("import ClientProvider from './client';") &&
          /export default createDemo\(\s*import\.meta\.url,[\s\S]*ClientProvider[\s\S]*\);/.test(
            source,
          ) &&
          componentImports.length > 0 &&
          componentImports.every((file) => fs.existsSync(file))
        );
      })
      .map(relative);
    expect(invalid).to.deep.equal([]);
  });
});
