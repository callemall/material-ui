# AGENTS.md

ESLint, TypeScript, the unit tests and CI enforce most conventions in this repository. Run the checks that cover your change (`pnpm eslint`, `pnpm typescript`, `pnpm test:unit <pattern>`); this file lists only what they can't catch.

- Run workspace commands from the repository root with `pnpm -F <package>`; don't `cd` into packages.
- Error messages in public packages must say what happened, why it is a problem, and how to fix it. If `pnpm extract-error-codes` creates a new code for a reworded message with the same arguments and meaning, update the existing entry in `docs/public/static/error-codes.json` instead.
- Generated files are checked in CI. Regenerate them instead of editing by hand: `pnpm proptypes && pnpm docs:api` after changing props or `.d.ts` files, and `pnpm test:regressions` for `*.a11y.json`.
- In component tests, drive behavior through `user.*` interactions and avoid `fireEvent` and `setProps` where possible. Gate tests that need real layout with `it.skipIf(isJsdom())`.
- PR titles: `[component] Imperative description`, for example `[button] Add loading state`.
