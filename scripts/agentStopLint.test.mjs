import { describe, it, expect } from 'vitest';
import { findChangedLintableFiles, runStopLint } from './agentStopLint.mjs';

function fakeGit({ mergeBase = 'abc123', diff = [], untracked = [] } = {}) {
  const calls = [];
  const git = (args) => {
    calls.push(args.join(' '));
    if (args[0] === 'merge-base') {
      if (mergeBase === null) {
        throw new Error('fatal: Not a valid object name origin/master');
      }
      return `${mergeBase}\n`;
    }
    if (args[0] === 'diff') {
      return diff.map((file) => `${file}\0`).join('');
    }
    return untracked.map((file) => `${file}\0`).join('');
  };
  return { git, calls };
}

describe('agentStopLint', () => {
  it('lints changed and untracked source and markdown files, deduplicated and sorted', () => {
    const { git, calls } = fakeGit({
      diff: ['packages/a/Button.tsx', 'docs/page.md', 'pnpm-lock.yaml'],
      untracked: ['docs/demos/new/Demo.tsx', 'packages/a/Button.tsx', 'logo.svg'],
    });
    expect(findChangedLintableFiles(git)).to.deep.equal([
      'docs/demos/new/Demo.tsx',
      'docs/page.md',
      'packages/a/Button.tsx',
    ]);
    expect(calls).to.include('diff --name-only -z --diff-filter=d abc123');
  });

  it('falls back to the working tree when there is no origin/master', () => {
    const { git, calls } = fakeGit({ mergeBase: null, diff: ['a.js'] });
    expect(findChangedLintableFiles(git)).to.deep.equal(['a.js']);
    expect(calls).to.include('diff --name-only -z --diff-filter=d HEAD');
  });

  it('blocks the stop with the lint output when lint fails', () => {
    const { git } = fakeGit({ diff: ['a.test.js'] });
    const linted = [];
    const result = runStopLint(
      {},
      {
        git,
        lint: (files) => {
          linted.push(files);
          return { ok: false, output: 'a.test.js: prefer-screen-queries' };
        },
      },
    );
    expect(linted).to.deep.equal([['a.test.js']]);
    expect(result.exitCode).to.equal(2);
    expect(result.message).to.include('a.test.js: prefer-screen-queries');
  });

  it('lets the stop through when lint passes', () => {
    const { git } = fakeGit({ diff: ['a.js'] });
    expect(runStopLint({}, { git, lint: () => ({ ok: true, output: '' }) })).to.deep.equal({
      exitCode: 0,
      message: '',
    });
  });

  it('does not lint when nothing lintable changed', () => {
    const { git } = fakeGit({ diff: ['pnpm-lock.yaml'] });
    const result = runStopLint(
      {},
      {
        git,
        lint: () => {
          throw new Error('lint should not run');
        },
      },
    );
    expect(result.exitCode).to.equal(0);
  });

  it('lets a second stop attempt through so a failing lint cannot loop forever', () => {
    const { git } = fakeGit({ diff: ['a.js'] });
    const result = runStopLint(
      { stop_hook_active: true },
      { git, lint: () => ({ ok: false, output: 'still failing' }) },
    );
    expect(result.exitCode).to.equal(0);
  });
});
