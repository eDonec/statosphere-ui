# StatoSphere UI CLI Reference

Configuration is read from `components.json`.

> **IMPORTANT:** Always run commands using the project's package runner: `npx @statosphere/ui-cli@latest`, `pnpm dlx @statosphere/ui-cli@latest`, or `bunx --bun @statosphere/ui-cli@latest`. Check the project's lockfile to choose the right one. Examples below use `npx @statosphere/ui-cli@latest` but substitute the correct runner for the project.

> **IMPORTANT:** Only use the flags documented below. Do not invent or guess flags — if a flag isn't listed here, it doesn't exist. The CLI auto-detects the package manager from the project's lockfile; there is no `--package-manager` flag.

> **pnpm:** When the CLI says that pnpm did not run a build script, the files are written and the packages installed. The choice belongs to the user: ask, and after a yes run `pnpm approve-builds <package>`. Do not turn the check off in the settings of pnpm.

## Contents

- Commands: init, apply, preset, add (dry-run, smart merge), search, view, docs, diff, info, build, registry, migrate, eject, mcp
- Environment variables
- Template: site
- Presets: named, code, URL formats and fields
- Switching presets

---

## Commands

### `init` — Initialize or create a project

```bash
npx @statosphere/ui-cli@latest init [components...] [options]
```

Initializes StatoSphere UI in an existing StatoSphere site or creates a new one (when `--name` is provided). Optionally installs components in the same step.

| Flag                    | Short | Description                                               | Default |
| ----------------------- | ----- | --------------------------------------------------------- | ------- |
| `--template <template>` | `-t`  | Template (`site`)                                         | `site`  |
| `--preset [name]`       | `-p`  | Preset configuration (named, code, or URL)                | —       |
| `--yes`                 | `-y`  | Skip confirmation prompt                                  | `true`  |
| `--defaults`            | `-d`  | Use defaults (`--template=site --preset=nova`)            | `false` |
| `--force`               | `-f`  | Force overwrite existing configuration                    | `false` |
| `--cwd <cwd>`           | `-c`  | Working directory                                         | current |
| `--name <name>`         | `-n`  | Name for new project                                      | —       |
| `--silent`              | `-s`  | Mute output                                               | `false` |
| `--css-variables`       |       | Use CSS variables for theming (`--no-css-variables`)      | `true`  |
| `--rtl`                 |       | Enable RTL support (`--no-rtl` disables it)               | —       |
| `--pointer`             |       | Pointer cursor for buttons (`--no-pointer` disables it)   | —       |
| `--reinstall`           |       | Re-install existing UI components (`--no-reinstall`)      | —       |
| `--monorepo`            |       | Scaffold a monorepo project                               | —       |
| `--no-monorepo`         |       | Skip the monorepo prompt                                  | —       |

Without a terminal `init` asks nothing: it stops, writes nothing and lists the options that answer its questions. A new site needs `--name` and either `--preset` or `--defaults`. A project that has a `components.json` needs `--force`, and `--reinstall` or `--no-reinstall`.

`npx @statosphere/ui-cli@latest create` is an alias for `npx @statosphere/ui-cli@latest init`.

### `apply` — Apply a preset to an existing project

```bash
npx @statosphere/ui-cli@latest apply [preset] [options]
```

Applies a preset to an existing project, overwriting preset-driven config, fonts, CSS variables, and detected UI components.

| Flag                | Short | Description                                | Default |
| ------------------- | ----- | ------------------------------------------ | ------- |
| `--preset <preset>` | —     | Preset configuration (named, code, or URL) | —       |
| `--only [parts]`    | —     | Apply only parts: `theme`, `font`          | all     |
| `--yes`             | `-y`  | Skip confirmation prompt                   | `false` |
| `--cwd <cwd>`       | `-c`  | Working directory                          | current |
| `--silent`          | `-s`  | Mute output                                | `false` |

`[preset]` is a shorthand for `--preset <preset>`. If both are provided, they must match.
If no preset is provided, the CLI offers to open the custom preset builder on `ui.statosphere.dev/create`.

### `preset` — Inspect preset codes

```bash
npx @statosphere/ui-cli@latest preset decode <code> [--json]
npx @statosphere/ui-cli@latest preset url <code>
npx @statosphere/ui-cli@latest preset open <code>
npx @statosphere/ui-cli@latest preset resolve [--json] [-c <cwd>]
```

`decode` prints the values of a code, `url` its address in the preset builder, and `open` opens that in the browser. `resolve` prints the preset of the project.

### `add` — Add components

> **IMPORTANT:** To compare local components against upstream or to preview changes, ALWAYS use `npx @statosphere/ui-cli@latest add <component> --dry-run`, `--diff`, or `--view`. NEVER fetch raw files from GitHub or other sources manually. The CLI handles registry resolution, file paths, and CSS diffing automatically.

```bash
npx @statosphere/ui-cli@latest add [components...] [options]
```

Accepts component names, registry-prefixed names (`@acme/shimmer-button`),
GitHub item addresses (`owner/repo/item`), URLs, or local paths.

| Flag            | Short | Description                                                                                                          | Default |
| --------------- | ----- | -------------------------------------------------------------------------------------------------------------------- | ------- |
| `--yes`         | `-y`  | Skip confirmation prompt                                                                                             | `false` |
| `--overwrite`   | `-o`  | Overwrite existing files                                                                                             | `false` |
| `--cwd <cwd>`   | `-c`  | Working directory                                                                                                    | current |
| `--all`         | `-a`  | Add all available components                                                                                         | `false` |
| `--path <path>` | `-p`  | Target path for the component                                                                                        | —       |
| `--silent`      | `-s`  | Mute output                                                                                                          | `false` |
| `--dry-run`     |       | Preview all changes without writing files                                                                            | `false` |
| `--diff [path]` |       | Show diffs. Without a path, shows the first 5 files. With a path, shows that file only (implies `--dry-run`)         | —       |
| `--view [path]` |       | Show file contents. Without a path, shows the first 5 files. With a path, shows that file only (implies `--dry-run`) | —       |

#### Dry-Run Mode

Use `--dry-run` to preview what `add` would do without writing any files. `--diff` and `--view` both imply `--dry-run`.

```bash
# Preview all changes.
npx @statosphere/ui-cli@latest add button --dry-run

# Show diffs for all files (top 5).
npx @statosphere/ui-cli@latest add button --diff

# Show the diff for a specific file.
npx @statosphere/ui-cli@latest add button --diff button.tsx

# Show contents for all files (top 5).
npx @statosphere/ui-cli@latest add button --view

# Show the full content of a specific file.
npx @statosphere/ui-cli@latest add button --view button.tsx

# Works with URLs too.
npx @statosphere/ui-cli@latest add https://items.example.com/abc123 --dry-run

# Works with public GitHub registries too.
npx @statosphere/ui-cli@latest add owner/repo/item --dry-run

# CSS diffs.
npx @statosphere/ui-cli@latest add button --diff styles.css
```

**When to use dry-run:**

- When the user asks "what files will this add?" or "what will this change?" — use `--dry-run`.
- Before overwriting existing components — use `--diff` to preview the changes first.
- When the user wants to inspect component source code without installing — use `--view`.
- When checking what CSS changes would be made to `styles.css` — use `--diff styles.css`.
- When the user asks to review or audit third-party registry code before installing — use `--view` to inspect the source.

> **`npx @statosphere/ui-cli@latest add --dry-run` vs `npx @statosphere/ui-cli@latest view`:** Prefer `npx @statosphere/ui-cli@latest add --dry-run/--diff/--view` over `npx @statosphere/ui-cli@latest view` when the user wants to preview changes to their project. `npx @statosphere/ui-cli@latest view` only shows raw registry metadata. `npx @statosphere/ui-cli@latest add --dry-run` shows exactly what would happen in the user's project: resolved file paths, diffs against existing files, and CSS updates. Use `npx @statosphere/ui-cli@latest view` only when the user wants to browse registry info without a project context.

#### Smart Merge from Upstream

See [Updating Components in SKILL.md](./SKILL.md#updating-components) for the full workflow.

### `search` — Search registries

```bash
npx @statosphere/ui-cli@latest search [registries...] [options]
```

Fuzzy search across registries. Also aliased as `npx @statosphere/ui-cli@latest list`.
Supports namespaces (`@acme`), public GitHub registry sources (`owner/repo`),
and registry catalog URLs. Without `-q`, lists all items. When no registries are
passed, searches every registry configured in `components.json`.

| Flag                | Short | Description                                       | Default |
| ------------------- | ----- | ------------------------------------------------- | ------- |
| `--query <query>`   | `-q`  | Search query                                      | —       |
| `--type <type>`     | `-t`  | Filter by item type (e.g. `ui`, `block`, `hook`); comma-separated | —       |
| `--limit <number>`  | `-l`  | Max items to display                              | `100`   |
| `--offset <number>` | `-o`  | Items to skip                                     | `0`     |
| `--json`            |       | Output as JSON                                    | `false` |
| `--cwd <cwd>`       | `-c`  | Working directory                                 | current |

### `view` — View item details

```bash
npx @statosphere/ui-cli@latest view <items...> [options]
```

Prints items as JSON, with the contents of their files. The only flag is `--cwd` (`-c`). Examples:
`npx @statosphere/ui-cli@latest view @statosphere/button`,
`npx @statosphere/ui-cli@latest view owner/repo/item`.

### `docs` — Get component documentation URLs

```bash
npx @statosphere/ui-cli@latest docs <components...> [options]
```

Outputs resolved URLs for component documentation and examples. Accepts one or more component names. Fetch the URLs to get the actual content. `--json` prints them as JSON.

### `diff` — Check for updates

Do not use this command. Use `npx @statosphere/ui-cli@latest add --diff` instead.

### `info` — Project information

```bash
npx @statosphere/ui-cli@latest info [options]
```

Displays project info and `components.json` configuration. Run this first to discover the project's framework, aliases, Tailwind version, and resolved paths.

| Flag          | Short | Description       | Default |
| ------------- | ----- | ----------------- | ------- |
| `--cwd <cwd>` | `-c`  | Working directory | current |
| `--json`      |       | Output as JSON    | `false` |

**`project` fields:**

| Field              | Type      | Meaning                                                              |
| ------------------ | --------- | -------------------------------------------------------------------- |
| `framework`        | `string`  | `StatoSphere`, or `Manual` when the project does not depend on it    |
| `frameworkName`    | `string`  | `statosphere` or `manual`                                            |
| `frameworkVersion` | `string`  | Framework version (e.g. `0.12.1`)                                    |
| `srcDirectory`     | `boolean` | Whether the project uses a `src/` directory                          |
| `tailwindVersion`  | `string`  | `"v3"` or `"v4"`. Components need `"v4"`                             |
| `tailwindConfig`   | `string`  | Path to the Tailwind config file, usually `null`                     |
| `tailwindCss`      | `string`  | Path to the global CSS file: this is where custom CSS variables go   |
| `importAlias`      | `string`  | Import alias prefix (e.g. `@`, `~`)                                  |

**`config` fields:** `null` before `init`.

| Field                      | Type      | Meaning                                                                      |
| -------------------------- | --------- | ---------------------------------------------------------------------------- |
| `style`                    | `string`  | Visual style (e.g. `nova`, `vega`)                                           |
| `iconLibrary`              | `string`  | Icon library: the last part of `@statosphere/ui/icons/<library>`             |
| `rtl`                      | `boolean` | Whether components are written for right-to-left pages                       |
| `menuColor`, `menuAccent`  | `string`  | How menus are coloured                                                       |
| `aliases.components`       | `string`  | Component import alias (e.g. `@/components`)                                 |
| `aliases.utils`            | `string`  | Utils import alias (e.g. `@/lib/utils`)                                      |
| `aliases.ui`               | `string`  | UI component alias (e.g. `@/components/ui`)                                  |
| `aliases.lib`              | `string`  | Lib alias (e.g. `@/lib`)                                                     |
| `aliases.hooks`            | `string`  | Hooks alias (e.g. `@/hooks`)                                                 |
| `resolvedPaths`            | `object`  | Absolute file-system paths for each alias                                    |
| `registries`               | `object`  | Configured custom registries                                                 |

**`preset`** holds the preset code and its values, **`components`** the names of the installed components, or `null` when the registry does not answer.

**`links` fields:**

`links` has templated URLs for component docs, source, and examples. For resolved URLs, use `npx @statosphere/ui-cli@latest docs <component>` instead.

### `build` — Build a custom registry

```bash
npx @statosphere/ui-cli@latest build [registry] [options]
```

Builds `registry.json` into individual JSON files for distribution. Default input: `./registry.json`, default output: `./public/r`.

For authoring rules, `include`, item definitions, `registryDependencies`, and
GitHub registry behavior, see [registry.md](./registry.md).

| Flag              | Short | Description       | Default      |
| ----------------- | ----- | ----------------- | ------------ |
| `--output <path>` | `-o`  | Output directory  | `./public/r` |
| `--cwd <cwd>`     | `-c`  | Working directory | current      |

### `registry` — Manage registries

```bash
npx @statosphere/ui-cli@latest registry add @acme=https://acme.example.com/r/{name}.json
npx @statosphere/ui-cli@latest registry validate ./registry.json
```

`add` writes a registry to `components.json`, and takes `--cwd` (`-c`) and `--silent` (`-s`). Give the URL: there is no directory of registries to look a name up in. `validate` checks a source registry on disk or at `owner/repo`, and takes `--cwd` (`-c`).

### `migrate` — Run a migration

```bash
npx @statosphere/ui-cli@latest migrate --list
npx @statosphere/ui-cli@latest migrate icons --from lucide --to tabler
npx @statosphere/ui-cli@latest migrate base-color --from neutral --to zinc
npx @statosphere/ui-cli@latest migrate rtl "src/components/ui/**"
```

| Flag            | Short | Description                                   | Default |
| --------------- | ----- | --------------------------------------------- | ------- |
| `--list`        | `-l`  | List all migrations                           | `false` |
| `--from <name>` | `-f`  | Base color or icon library to migrate from    | —       |
| `--to <name>`   | `-t`  | Base color or icon library to migrate to      | —       |
| `--yes`         | `-y`  | Skip confirmation prompt                      | `false` |
| `--cwd <cwd>`   | `-c`  | Working directory                             | current |

### `eject` — Drop the dependency on the CLI

Copies `@statosphere/ui-cli/tailwind.css` into the global CSS file and removes the package. This cannot be undone. Flags: `--yes` (`-y`), `--cwd` (`-c`), `--silent` (`-s`).

### `mcp` — MCP server

See [mcp.md](./mcp.md).

---

## Environment variables

| Name           | Meaning                                                                         |
| -------------- | ------------------------------------------------------------------------------- |
| `REGISTRY_URL` | Another address for the `@statosphere` registry, for tests and offline work     |
| `GH_TOKEN`     | A token with read access, for a private GitHub registry. `GITHUB_TOKEN` works too |
| `HTTPS_PROXY`  | The proxy for every request. `HTTP_PROXY`, `ALL_PROXY` and lower case work too  |

---

## Templates

| Value  | What it makes                                                              | Monorepo support |
| ------ | -------------------------------------------------------------------------- | ---------------- |
| `site` | A StatoSphere site with Tailwind CSS, a layout, one page and a `button`    | Yes              |

With `--monorepo` the site is in `apps/web` and its components in `packages/ui`. For a new project without a preset, `--defaults`, `--monorepo` or `--no-monorepo`, the CLI asks whether to set up a monorepo. With a preset it makes a single site unless `--monorepo` is passed. In a monorepo run every command with `-c apps/web`.

---

## Presets

Three ways to specify a preset via `--preset`:

1. **Named:** `--preset nova` or `--preset lyra`
2. **Code:** `--preset a2r6bw` (version-prefixed base62 string, e.g. `a2r6bw` or `b0`)
3. **URL:** `--preset "https://ui.statosphere.dev/init?style=nova&..."`

> **IMPORTANT:** Never try to decode, fetch, or resolve preset codes manually. Preset codes are opaque — pass them directly to `npx @statosphere/ui-cli@latest init --preset <code>` and let the CLI handle resolution.
> Use `npx @statosphere/ui-cli@latest apply --preset <code>` when overwriting an existing project's preset.

## Switching Presets

Ask the user first: **overwrite**, **merge**, or **skip** existing components?

- **Overwrite / Re-install** → `npx @statosphere/ui-cli@latest apply --preset <code>`. Overwrites all detected component files with the new preset styles. Use when the user hasn't customized components.
- **Merge** → `npx @statosphere/ui-cli@latest init --preset <code> --force --no-reinstall`, then run `npx @statosphere/ui-cli@latest info` to get the list of installed components and use the [smart merge workflow](./SKILL.md#updating-components) to update them one by one, preserving local changes. Use when the user has customized components.
- **Skip** → `npx @statosphere/ui-cli@latest init --preset <code> --force --no-reinstall`. Only updates config and CSS variables, leaves existing components as-is.

Always run preset commands inside the user's project directory. `apply` only works in an existing project with a `components.json` file.
