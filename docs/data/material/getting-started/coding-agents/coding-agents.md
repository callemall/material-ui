# Coding agents

<p class="description">Install Material UI agent skills in your coding agent.</p>

Material UI ships agent skills for common integration topics—`material-ui-nextjs`, `material-ui-styling`, `material-ui-tailwind`, and `material-ui-theming`—in the `@mui/material` package.

## Installation

In a project with `@mui/material` installed, run:

```bash
npx skills sync
```

This links the skills that ship with your installed version of `@mui/material` into your coding agent's skills folder, so they always match the version you use.
The skills are linked from `node_modules`, so upgrading `@mui/material` updates them.
To also pick up skills that a new version adds, run the command from your project's `prepare` script:

```json
{
  "scripts": {
    "prepare": "skills sync -y --no-frozen-lockfile"
  },
  "devDependencies": {
    "skills": "^1.10.1"
  }
}
```

`--no-frozen-lockfile` keeps installs in CI from failing when an upgrade hasn't updated `skills-lock.json` yet.

## Usage

Your coding agent loads a skill on its own when a task matches it, such as setting up Tailwind CSS with Material UI.
To load one explicitly, ask for it by name, for example "use the material-ui-tailwind skill".
