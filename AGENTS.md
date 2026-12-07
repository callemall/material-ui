# AGENTS.md

ESLint, TypeScript, the unit tests and CI enforce most conventions in this repository. Run the checks that cover your change (`pnpm eslint`, `pnpm typescript`, `pnpm test:node <pattern>`, which skips the browser projects; `pnpm test:browser <pattern>` for layout-dependent tests); this file lists only what they can't catch.

- In component tests, drive behavior through `user.*` interactions and avoid `fireEvent` and `setProps` where possible. Gate tests that need real layout with `it.skipIf(isJsdom())`.
- PR titles: `[component] Imperative description`, for example `[button] Add loading state`.
