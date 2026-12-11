# Coding agents

<p class="description">Install Material UI agent skills in your coding agent.</p>

Material UI ships agent skills for common integration topics in the `@mui/material` package.

## Installation

In a project with `@mui/material` installed, run:

<codeblock storageKey="package-manager">

```bash npm
npx skills sync
```

```bash pnpm
pnpm dlx skills sync
```

```bash yarn
yarn dlx skills sync
```

</codeblock>

This links the skills that ship with `@mui/material` from `node_modules` into your coding agent's skills folder, so they match your installed version, also after upgrades.
To run sync after dependency installation, add a `prepare` script:

```json
{
  "scripts": {
    "prepare": "skills sync -y"
  }
}
```
