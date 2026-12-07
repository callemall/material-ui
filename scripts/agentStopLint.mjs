// Claude Code `Stop` hook: before an agent finishes, lint the files it changed and send
// failures back so it fixes them. Exit code 2 blocks the stop and feeds stderr to the agent.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const LINTABLE = /\.(?:[cm]?[jt]sx?|md)$/;

/**
 * @param {string} gitOutput NUL-separated paths
 * @returns {string[]}
 */
function splitPaths(gitOutput) {
  return gitOutput.split('\0').filter(Boolean);
}

/**
 * @param {(args: string[]) => string} git
 * @returns {string[]}
 */
export function findChangedLintableFiles(git) {
  let base = 'HEAD';
  try {
    base = git(['merge-base', 'HEAD', 'origin/master']).trim();
  } catch {
    // No upstream ref (fresh clone without remotes): only the working tree counts.
  }
  const files = new Set([
    ...splitPaths(git(['diff', '--name-only', '-z', '--diff-filter=d', base])),
    ...splitPaths(git(['ls-files', '--others', '--exclude-standard', '-z'])),
  ]);
  return [...files].filter((file) => LINTABLE.test(file)).sort();
}

/**
 * @param {{ stop_hook_active?: boolean }} input
 * @param {{ git: (args: string[]) => string, lint: (files: string[]) => { ok: boolean, output: string } }} deps
 * @returns {{ exitCode: 0 | 2, message: string }}
 */
export function runStopLint(input, { git, lint }) {
  if (input.stop_hook_active) {
    return { exitCode: 0, message: '' };
  }
  const files = findChangedLintableFiles(git);
  if (files.length === 0) {
    return { exitCode: 0, message: '' };
  }
  const result = lint(files);
  if (result.ok) {
    return { exitCode: 0, message: '' };
  }
  return {
    exitCode: 2,
    message: `ESLint/Prettier failed on files you changed. Fix these before finishing:\n${result.output}`,
  };
}

function lintWithCli(files) {
  const outputs = [];
  let ok = true;
  for (const [command, args] of [
    ['eslint', ['--max-warnings', '0', '--no-warn-ignored', ...files]],
    ['prettier', ['--check', '--ignore-unknown', ...files]],
  ]) {
    try {
      execFileSync('pnpm', ['exec', command, ...args], { encoding: 'utf8', stdio: 'pipe' });
    } catch (error) {
      ok = false;
      outputs.push(`$ ${command}\n${error.stdout ?? ''}${error.stderr ?? ''}`);
    }
  }
  return { ok, output: outputs.join('\n') };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // Hooks inherit the agent's shell cwd, but git reports paths relative to the repository root.
  process.chdir(execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim());
  const stdin = readFileSync(0, 'utf8');
  const { exitCode, message } = runStopLint(stdin.trim() ? JSON.parse(stdin) : {}, {
    git: (args) => execFileSync('git', args, { encoding: 'utf8', stdio: 'pipe' }),
    lint: lintWithCli,
  });
  if (message) {
    process.stderr.write(message);
  }
  process.exit(exitCode);
}
