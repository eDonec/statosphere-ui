# @statosphere/ui-cli

The command line tool of the StatoSphere port of [shadcn/ui](https://ui.shadcn.com). It starts sites, adds components to them as source files you own, and builds registries of your own. It is shadcn's CLI, ported: the commands, `components.json`, the registry format and the preset codes are the same.

It has no dependencies.

```sh
npx @statosphere/ui-cli init
npx @statosphere/ui-cli add button card
```

Installed in a project, the command is `stato-ui`. It needs Node 22.18 or later.

## Commands

| Command          | Does                                                                                                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `init`, `create` | Sets up an existing StatoSphere site, or creates one (`--name`, `--monorepo`), with a preset                                      |
| `add`            | Adds items from a registry, a URL, a GitHub repository or a local file. `--dry-run`, `--diff` and `--view` show what would change |
| `apply`          | Applies another preset to a project, or its theme or font alone (`--only`)                                                        |
| `search`, `list` | Searches the items of registries                                                                                                  |
| `view`           | Prints items as JSON                                                                                                              |
| `docs`           | Gives the documentation and API links of components                                                                               |
| `info`           | Describes the project                                                                                                             |
| `migrate`        | Moves a project to another icon library or base color, or to classes for right-to-left text                                       |
| `eject`          | Puts `@statosphere/ui-cli/tailwind.css` into your own CSS and removes the package                                                 |
| `preset`         | `decode`, `url` and `open` a preset code                                                                                          |
| `registry`       | `add` registries to a project, `validate` your own                                                                                |
| `build`          | Builds the JSON files of a registry                                                                                               |
| `mcp`            | The MCP server for coding agents, and `mcp init` to set one up                                                                    |

`stato-ui <command> --help` lists every flag.

## The registry

`init`, `add`, `apply`, `search`, `view`, `docs`, `registry add` and the migrations of icons and base color read components from `https://ui.statosphere.dev/r`. When nothing answers there, they say so with the address and stop before they write: no folder is made and no file changes. `info` leaves out the list of installed components. `preset`, `eject`, `build`, `registry validate` and `migrate rtl` need no registry, and neither do items from a file, another registry or GitHub in a project that is set up.

Set `REGISTRY_URL` in the shell to use another address. A `.env` file does not change it.

```sh
REGISTRY_URL=http://localhost:3000/r npx @statosphere/ui-cli add button
```

`npm run registry -w @statosphere/ui-cli` in [the repository](https://github.com/eDonec/statosphere-ui) writes the whole registry to `.tmp/r`. Any server of static files can serve it: serve `.tmp`, and the address ends in `/r`.

The same components are in the npm package [`@statosphere/ui`](https://www.npmjs.com/package/@statosphere/ui), which needs neither this tool nor a registry.

## In code

| Import                              | Gives                                                                                             |
| ----------------------------------- | ------------------------------------------------------------------------------------------------- |
| `@statosphere/ui-cli/preset`        | Preset codes: `encodePreset`, `decodePreset`, and the styles, themes and fonts. Runs in a browser |
| `@statosphere/ui-cli/schema`        | The registry schemas. Runs in a browser                                                           |
| `@statosphere/ui-cli/registry`      | Reading and resolving registries                                                                  |
| `@statosphere/ui-cli/schema/*.json` | The JSON Schema files                                                                             |
| `@statosphere/ui-cli/tailwind.css`  | The utilities and variants that the components use                                                |

## Credit

shadcn/ui is by [shadcn](https://github.com/shadcn-ui/ui) and its contributors, under the MIT licence. Much of the engine here is their code, changed for StatoSphere. `LICENSE` keeps their notice.
