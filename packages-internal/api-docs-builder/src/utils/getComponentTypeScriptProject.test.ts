import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTypeScriptProject } from './createTypeScriptProject';
import getComponentTypeScriptProject from './getComponentTypeScriptProject';
import { resolveExportSpecifier } from './resolveExportSpecifier';

describe('getComponentTypeScriptProject', () => {
  let directory: string;

  beforeEach(() => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), 'mui-component-project-'));
    fs.writeFileSync(
      path.join(directory, 'tsconfig.build.json'),
      JSON.stringify({ compilerOptions: { strict: true, types: [], noLib: true } }),
    );
    fs.writeFileSync(path.join(directory, 'index.ts'), 'export const Existing = {};');
  });

  afterEach(() => {
    fs.rmSync(directory, { recursive: true });
  });

  function createProject() {
    return createTypeScriptProject({
      name: 'fixture',
      rootPath: directory,
      entryPointPath: 'index.ts',
    });
  }

  it.each(['Existing', 'Unstable_Existing'])(
    'preserves the project for the %s entrypoint export',
    (exportName) => {
      fs.writeFileSync(path.join(directory, 'index.ts'), `export const ${exportName} = {};`);
      const project = createProject();

      expect(
        getComponentTypeScriptProject(project, path.join(directory, 'Existing.js'), 'Existing'),
      ).to.equal(project);
    },
  );

  it('resolves a default component and its slot types without changing the shared exports', () => {
    const filename = path.join(directory, 'Preview.tsx');
    fs.writeFileSync(
      filename,
      `export interface PreviewSlots { root?: string; }
       export interface PreviewProps { slots?: PreviewSlots; }
       export default function Preview(props: PreviewProps) { return null; }`,
    );
    const project = createProject();
    const componentProject = getComponentTypeScriptProject(project, filename, 'Preview');

    expect(componentProject.program).to.equal(project.program);
    expect(componentProject.checker).to.equal(project.checker);
    expect(componentProject.exports).to.include.all.keys('Existing', 'Preview', 'PreviewSlots');
    expect(
      resolveExportSpecifier(
        componentProject.exports.Preview,
        componentProject,
      ).valueDeclaration!.getSourceFile().fileName,
    ).to.equal(filename);
    expect(project.exports).to.have.all.keys('Existing');
  });

  it('prefers a matching named component over an unrelated default export', () => {
    const filename = path.join(directory, 'Preview.tsx');
    fs.writeFileSync(filename, 'export function Preview() {} export default function Other() {}');
    const project = getComponentTypeScriptProject(createProject(), filename, 'Preview');

    expect(project.exports.Preview.valueDeclaration!.getText()).to.equal(
      'export function Preview() {}',
    );
  });

  it('keeps the existing failure path for files without a component export', () => {
    const filename = path.join(directory, 'Preview.tsx');
    fs.writeFileSync(filename, 'export interface PreviewSlots { root?: string; }');
    const project = createProject();

    expect(getComponentTypeScriptProject(project, filename, 'Preview')).to.equal(project);
    expect(
      getComponentTypeScriptProject(project, path.join(directory, 'Missing.tsx'), 'Missing'),
    ).to.equal(project);
  });
});
