# Material UI agent skills

Skills for people who build with Material UI. Each skill is a folder here, and the build copies this folder into `@mui/material` at `skills/`.

## Distribution

- **npm:** `npx skills sync` links the skills from `node_modules` into the project's agent folders, so they match the installed version. This is the channel the docs recommend.
- **`skills` CLI:** `npx skills add mui/material-ui` installs from the default branch. The root `skills.sh.json` points it here.
- **Plugin marketplaces** (Claude Code, Codex): the root `.claude-plugin/marketplace.json` and `.agents/plugins/marketplace.json` point here. They install from the default branch and aren't advertised in the docs.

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

1. Create `<kebab-case-name>/SKILL.md` in this folder, with `name` and `description` frontmatter.
2. Add it to the skills table in the root `AGENTS.md`.
