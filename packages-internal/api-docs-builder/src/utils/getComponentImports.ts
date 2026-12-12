import { toGitHubPath } from '../buildApiUtils';
import type { TypeScriptProject } from './createTypeScriptProject';

/**
 * Gets the subpath import and, when exported by the package root, the barrel import.
 * The local import name is independent of the component's public export name.
 */
export default function getComponentImports(
  name: string,
  filename: string,
  project: TypeScriptProject,
  localImportName = name,
) {
  const githubPath = toGitHubPath(filename);
  const rootImportPath = githubPath.replace(
    /\/packages\/mui(?:-([^/]+))?\/src\/.*/,
    (match, pkg) => `@mui/${pkg}`,
  );
  const subdirectoryImportPath = githubPath.replace(
    /\/packages\/mui(?:-([^/]+))?\/src\/([^\\/]+)\/.*/,
    (match, pkg, directory) => `@mui/${pkg}/${directory}`,
  );

  const exportName = githubPath.includes('Unstable_') ? `Unstable_${name}` : name;
  const namedImportName =
    exportName === localImportName ? exportName : `${exportName} as ${localImportName}`;
  const subpathImport =
    rootImportPath === '@mui/base'
      ? `import { ${namedImportName} } from '${subdirectoryImportPath}';`
      : `import ${localImportName} from '${subdirectoryImportPath}';`;
  const rootImport = `import { ${namedImportName} } from '${rootImportPath}';`;

  return project.exports[exportName] ? [subpathImport, rootImport] : [subpathImport];
}
