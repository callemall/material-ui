# Material UI agent skills

Packaged guidance for AI agents and humans. Each skill is a directory under `packages/mui-material/skills/`, which ships in `@mui/material`:

```text
packages/mui-material/skills/
├── README.md                    # this file
├── material-ui-styling/         # sx vs styled vs theme vs global CSS
│   ├── AGENTS.md                # full guide (read for complete detail)
│   ├── SKILL.md                 # entry point + index
│   ├── README.md
│   ├── metadata.json
│   └── reference.md
├── material-ui-theming/         # createTheme, tokens, dark mode, CSS variables
│   ├── AGENTS.md
│   ├── SKILL.md
│   ├── README.md
│   ├── metadata.json
│   └── reference.md
├── material-ui-nextjs/          # Next.js App/Pages Router, cache, fonts, Link
│   ├── AGENTS.md
│   ├── SKILL.md
│   ├── README.md
│   ├── metadata.json
│   └── reference.md
└── material-ui-tailwind/        # Tailwind v4 layers + v3 interoperability
    ├── AGENTS.md
    ├── SKILL.md
    ├── README.md
    ├── metadata.json
    └── reference.md
```

## Files in each skill

| File            | Purpose                                                             |
| :-------------- | :------------------------------------------------------------------ |
| `AGENTS.md`     | Full guide — the canonical source of truth for all agents and tools |
| `SKILL.md`      | Entry point and index (frontmatter + section summary)               |
| `README.md`     | Human-readable overview                                             |
| `metadata.json` | Machine-readable metadata (version, references)                     |
| `reference.md`  | Quick-reference cheat sheet (imports, API shapes)                   |

## Discovery

The root `AGENTS.md` lists each skill and links directly to each skill's `AGENTS.md`. Any agent that reads `AGENTS.md` files will find the skills from there.

## Distribution

This folder is the single source for every channel:

- **npm:** this folder is copied into `@mui/material` at `skills/` on build. `npx skills experimental_sync` links it from `node_modules`, so the skill matches the installed version.
- **`skills` CLI:** `npx skills add mui/material-ui` installs from the default branch (latest). The root `skills.sh.json` points it here.
- **Plugin marketplaces:** `claude plugin marketplace add mui/material-ui`, then `claude plugin install material-ui@material-ui`. Codex reads `.agents/plugins/marketplace.json`. Both install `@mui/material` from npm: the package is the plugin (manifests in `packages/mui-material/.claude-plugin/` and `.codex-plugin/`, their `version` follows `package.json`: `lerna version` syncs it, and a test fails if it drifts), so they update with releases.

## Guidelines

Use skills for:

- Multi-step workflows: migrations (run `npx @mui/codemod` first, then fix what's left), framework setup, major-version upgrades.
- Fix guides that runtime error codes link to.
- Pointing the agent to the right bundled doc for a task (`node_modules/@mui/material/docs/…`), instead of repeating its content.

Don't use skills for:

- API reference or anything version-specific: that belongs in the docs, which ship with the package. Skills installed from GitHub are the latest version, not the installed one.
- Styling guidance or styled examples.
- MCP configuration.
- Workflows for contributors to this repo (review, release): those live in `.agents/skills/`, are marked `metadata.internal: true`, and are never published.

How to write them:

- Work at any installed version: read the installed version from `package.json` first, then use that version's docs in `node_modules`.
- Link to the docs instead of copying them, so skills don't drift.
- Write the `description` around when to use the skill, so agents actually invoke it.

## Adding a skill

1. Create `<kebab-case-name>/` in this folder with `AGENTS.md`, `SKILL.md`, `README.md`, `metadata.json` (optional: `reference.md`).
2. Add an entry to the table in the root `AGENTS.md` linking to the new `AGENTS.md`.
3. List the new skill in the catalog below.

## Catalog

| Folder                                          | Focus                                                                                                          |
| :---------------------------------------------- | :------------------------------------------------------------------------------------------------------------- |
| [material-ui-styling](./material-ui-styling/)   | Choosing styling scope: `sx`, `styled()`, theme overrides, global CSS; slots and state                         |
| [material-ui-theming](./material-ui-theming/)   | Theme object, design tokens, `colorSchemes`, `cssVariables` / `theme.vars`, TypeScript augmentation            |
| [material-ui-nextjs](./material-ui-nextjs/)     | `@mui/material-nextjs`, App/Pages Router, Emotion cache, `next/font`, CSS layers, Next `Link` + MUI            |
| [material-ui-tailwind](./material-ui-tailwind/) | Tailwind v4 `@layer` + `enableCssLayer`; `className` / `slotProps`; v3 preflight / `important` / `injectFirst` |
