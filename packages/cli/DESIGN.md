# How the CLI is built

`packages/cli` ports three packages of shadcn: `shadcn` (commands), `@shadcn/registry` (engine) and the tests of both. This file holds the decisions. What was left out is in `docs/exclusions/cli.md`.

## Shape

| Folder                                            | Holds                                                                       |
| ------------------------------------------------- | --------------------------------------------------------------------------- |
| `src/commands`, `src/preflights`                  | One file per command, and the checks before it                              |
| `src/registry`                                    | Addresses, fetching, authentication, GitHub, resolving, building, searching |
| `src/schema`                                      | The registry and `components.json` schemas                                  |
| `src/preset`                                      | Preset codes, styles, themes, fonts, and what `/init` answers               |
| `src/codemod`, `src/transformers`, `src/updaters` | Editing the files of a project                                              |
| `src/theme`                                       | Dark mode, copied into the templates                                        |
| `src/mcp`                                         | The MCP server                                                              |
| `scripts/registry`                                | Builds the public registry from `packages/ui`. Not published                |
| `templates`                                       | The site and the monorepo that `init` copies                                |
| `schema`                                          | The JSON Schema files                                                       |

The engine is shadcn's code, changed where StatoSphere differs, so that a fix there is easy to bring over and its tests run here as they are.

## No dependencies

shadcn's CLI installs 31 packages directly. Here each is replaced by a small module (`glob.ts`, `fs.ts`, `spinner.ts`, `run.ts`, `tsconfig.ts`, `schema/z.ts`, `mcp/server.ts` and others) or bundled by esbuild (`@babel/parser`, `postcss`, `commander`, `undici`). `THIRD-PARTY-LICENSES.txt` lists what is bundled. `undici` is in a file of its own, loaded when a proxy is set in the environment.

`preset` and `schema` are built apart for the browser. The build fails when either reaches a Node module.

## Behaviour that differs

- **Frameworks.** A project that depends on `statosphere` is `statosphere`, any other is `manual`. `init` accepts the first only; `add` works in both.
- **Pages.** `app/login/page.tsx` in an item becomes `src/pages/login.tsx`, `layout` becomes `_layout`, and route groups go. So items written for Next.js land where a StatoSphere site looks for them.
- **`class`.** The class transformers read `class` as well as `className`, `variants()` as well as `cva()`, and constants of the module that hold classes.
- **`/init` is answered here.** A preset URL of our own site is resolved in the CLI instead of asked from a server, which gives the same item offline and sends nothing about the user.
- **Library files.** Our components import small files of `lib`, where shadcn's import packages. In a monorepo a `lib` or `hooks` file that a component imports goes to the package of the components, and an app file that needs it imports it from there. `--path` moves the component and leaves its library files. shadcn puts the hook of its sidebar in the app, where the sidebar cannot find it.
- **`utils.ts`** of a project that exports `cn` is kept, without a question. `--overwrite` replaces it.
- **A library is not a site.** A package with `"statosphere": true` in its `package.json` is `manual`, so `apply` asks for the workspace of the site.
- **One template.** Its prompt is skipped. The monorepo prompt stays.
- **`"use client"`** is removed when `rsc` is false. shadcn's expression keeps state between files and skips every other one; this one does not.
- **Dark mode** is a script in `<head>` and a behaviour on `<body>` (the `d` key), where shadcn has a React provider.
- **`$schema`** in a written `components.json` is always the public address, also when `REGISTRY_URL` points elsewhere.

- **A registry that does not answer** is an error of its own, `RegistryUnreachableError`: the address, the reason and what to do, without the advice to open an issue. An answer that is not JSON counts too. `init`, `add` and `apply` fetch the items they need before they make a folder or write `components.json`.

## Environment

`REGISTRY_URL` changes the registry, `STATO_UI_TEMPLATE_DIR` the folder of templates.

## The public registry

```sh
npm run registry -w @statosphere/ui-cli
```

The website serves it: the file routes under `apps/www/src/pages/r` give each file of `createRegistry()` (`scripts/registry/create.ts`), and `schema.json.ts` and `schema/[name].json.ts` give the JSON schemas. `createRegistry()` gives a function for each path and makes a content only when it is called, so that listing the paths of a route costs no more than reading the sources. The command writes the same files to a folder, `.tmp/r` unless `--output` names one. It holds an index, every item in each of the 8 styles, colors, icons and the list of registries. `--components`, `--blocks`, `--output` and `--style` change where from, where to and what.

- `lib/cn.ts` is published as `lib/utils.ts`, the name shadcn's items import.
- A `lib` file that one item uses is a file of that item. One that several use is a `registry:lib` item. Behaviours (`*.client.ts`) are `lib` files.
- `cn-*` names are replaced by the classes of the style. Names that no style defines are dropped, apart from the ones the CLI replaces later (`cn-menu-target`, `cn-rtl-flip` and a few more).
- `behaviours/` is written to `lib/`. A behaviour whose name a file of `lib/` has already becomes `<name>-behaviour`.
- Classes that a component joins in the browser with a template string are merged again in one `cn()` call, so that a user's class still wins. A join that cannot be merged stops the build and names the file.
- `<Icon>` is written as shadcn's `IconPlaceholder`, and the CLI puts the icon of the chosen library in its place.

### Blocks

A block is a folder in `apps/www/src/blocks`:

```text
login-01/
  block.json        title, description, categories, page
  page.tsx
  components/login-form.tsx
  lib/, hooks/      when it needs them
```

`page` is the route, such as `login`. Imports come from `@statosphere/ui/...` or are relative. Dependencies are found from the imports.

## Tests

`npm test` runs the tests of the engine and the commands, `npm run test:cli` builds the package and runs it as a user would, against a registry built from `packages/ui` and an npm server that serves the packages of this repository and the installed `statosphere`. Vitest is used, which the rest of the repository does not: shadcn's 120 test files are written for it, and porting them with their mocks and snapshots unchanged is what keeps them as strict as they were. `test/reporter.ts` writes the results that `parity/tests` checks.

The expected files of the corpus tests come from running shadcn's own code on the same input.

`test/cli/fixtures/components` holds a few items that the end to end tests need. One is used only while `packages/ui` or the website has none of that name, except `alert-dialog`, whose fixture always wins because a test asserts the exact item.
