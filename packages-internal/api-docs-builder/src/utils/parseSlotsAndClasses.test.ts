import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { ProjectSettings } from '../ProjectSettings';
import { createTypeScriptProject } from './createTypeScriptProject';
import parseSlotsAndClasses, { getSlotDefaultError } from './parseSlotsAndClasses';
import getComponentTypeScriptProject from './getComponentTypeScriptProject';

const projectSettings: ProjectSettings = {
  output: { apiManifestPath: '' },
  typeScriptProjects: [],
  getApiPages: () => [],
  getComponentInfo: () => {
    throw new Error('Component lookup is not used when parsing slots and classes.');
  },
  translationLanguages: [],
  skipComponent: () => false,
  translationPagesDirectory: '',
  generateClassName: (name, slot) => (slot === 'disabled' ? 'Mui-disabled' : `${name}-${slot}`),
  isGlobalClassName: (slot) => slot === 'disabled',
};

describe('parseSlotsAndClasses', () => {
  let directory: string;

  beforeEach(() => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), 'mui-slots-and-classes-'));
    fs.writeFileSync(
      path.join(directory, 'tsconfig.build.json'),
      JSON.stringify({
        compilerOptions: {
          strict: true,
          jsx: 'react',
          module: 'esnext',
          moduleResolution: 'bundler',
          types: [],
          paths: {
            react: [
              path.resolve(import.meta.dirname, '../../../../node_modules/@types/react/index.d.ts'),
            ],
            '@mui/types': [
              path.resolve(import.meta.dirname, '../../../../packages/mui-types/src/index.ts'),
            ],
          },
        },
      }),
    );
  });

  afterEach(() => {
    fs.rmSync(directory, { recursive: true });
  });

  [
    { generic: true, overridable: false },
    { generic: true, overridable: true },
    { generic: false, overridable: false },
  ].forEach(({ generic, overridable }) => {
    it(`extracts ${generic ? 'inherited generic' : 'local'} classes from ${overridable ? 'OverridableComponent' : 'forwardRef'} props`, () => {
      fs.writeFileSync(
        path.join(directory, 'Preview.tsx'),
        `import * as React from 'react';
        import { OverridableComponent } from '@mui/types';
        interface SharedClasses {
          /** Styles applied to the root. */
          root: string;
          /** State class applied when disabled. */
          disabled: string;
          /** @ignore */
          internal: string;
        }
        interface PreviewClasses extends SharedClasses {
          /** Styles applied when dense. */
          dense: string;
        }
        interface VisualProps<Classes> { classes?: Partial<Classes>; }
        export interface PreviewSlots {
          /**
           * The root component.
           * @default 'div'
           */
          root?: React.ElementType;
        }
        interface PreviewProps${generic ? ' extends VisualProps<PreviewClasses>' : ''} {
          ${generic ? '' : 'classes?: Partial<PreviewClasses>;'}
          slots?: PreviewSlots;
        }
        const Preview = React.forwardRef<HTMLDivElement, PreviewProps>(function Preview(props, ref) {
          return null;
        })${overridable ? " as OverridableComponent<{ props: PreviewProps; defaultComponent: 'div' }>" : ''};
        export default Preview;`,
      );

      fs.writeFileSync(path.join(directory, 'index.ts'), 'export {};');
      const typescriptProject = createTypeScriptProject({
        name: 'fixture',
        rootPath: directory,
        entryPointPath: 'index.ts',
      });
      const { slots, classes } = parseSlotsAndClasses({
        typescriptProject: getComponentTypeScriptProject(
          typescriptProject,
          path.join(directory, 'Preview.tsx'),
          'Preview',
        ),
        projectSettings,
        componentName: 'Preview',
        muiName: 'MuiPreview',
      });

      expect(slots).to.deep.equal([
        {
          name: 'root',
          description: 'The root component.',
          default: "'div'",
          class: 'MuiPreview-root',
        },
      ]);
      expect(classes.map((definition) => definition.key)).to.have.members(['disabled', 'dense']);
      expect(classes.find((definition) => definition.key === 'disabled')).to.deep.include({
        className: 'Mui-disabled',
        description: 'State class applied when disabled.',
        isGlobal: true,
      });
      expect(classes.find((definition) => definition.key === 'dense')).to.deep.include({
        className: 'MuiPreview-dense',
        description: 'Styles applied when dense.',
        isGlobal: false,
      });
    });
  });
});

const location = 'the `ThingSlots` interface';

describe('getSlotDefaultError', () => {
  it('accepts a component', () => {
    expect(getSlotDefaultError('Paper', location)).to.equal(null);
  });

  it('accepts a quoted HTML tag', () => {
    expect(getSlotDefaultError("'div'", location)).to.equal(null);
  });

  it('accepts null', () => {
    expect(getSlotDefaultError('null', location)).to.equal(null);
  });

  it('accepts free text', () => {
    expect(
      getSlotDefaultError('DateField or TimeField, depending on the Picker.', location),
    ).to.equal(null);
  });

  it('fails without a default', () => {
    expect(getSlotDefaultError(undefined, location)).to.match(/has no `@default`/);
    expect(getSlotDefaultError(' ', location)).to.match(/has no `@default`/);
  });

  it('fails on undefined', () => {
    expect(getSlotDefaultError('undefined', location)).to.contain('`@default null`');
  });

  it('fails on an HTML tag that is not in single quotes', () => {
    ['span', '"span"', '`span`', '<span>', '<span />'].forEach((value) => {
      expect(getSlotDefaultError(value, location)).to.contain("`@default 'span'`");
    });
  });

  it('fails on a wrapped null', () => {
    expect(getSlotDefaultError('`null`', location)).to.contain('`@default null`');
  });
});
