# Plan

Port all of shadcn/ui, its component library and its website, to StatoSphere. The source is the commit in `docs/reference.json`, checked out at `.reference/ui` (not committed).

## Done means

1. Every item of the parity ledger is `done`, or `excluded` with a reason. The ledger is generated from the reference, never written by hand, so nothing is forgotten in silence.
2. Rendered output and behaviour match: anatomy, `data-slot`, variants, all eight styles, light, dark, RTL, keyboard, focus, ARIA.
3. For every component, the script a browser receives is strictly smaller than that of the shadcn component, minified and compressed, with React left out of shadcn's figure. The same holds for all components together. A test measures both sides from real builds.
4. The website has every page of ui.shadcn.com except the registry directory, built with StatoSphere and with these components.
5. `@statosphere/ui` is on npm, and a new site can install and use it from its docs.
6. Every test scenario of shadcn and of the libraries its components are made of is ported with its full strength, or excluded with a reason, by the rules of `docs/tests.md`.

## Decisions

| Question | Decision |
| --- | --- |
| Base libraries (Base UI, Radix, React Aria, UI SDK) | One base, native to StatoSphere. API and anatomy follow shadcn's default, `base`. What only another base has is added when it is a feature and not a spelling. The base switcher goes |
| Styles | Keep the `cn-*` class contract and port the eight `style-*.css` files, so the look is shadcn's own |
| Behaviour | The platform first: `<dialog>`, `popover`, invoker commands, `<details>`, anchor positioning, `:has()`, scroll snap, form controls. Script only for what the platform does not do or does not do accessibly |
| Composition | shadcn's compound parts stay: `<Dialog><DialogTrigger/><DialogContent/></Dialog>` |
| Third-party widgets (cmdk, embla, vaul, sonner, day-picker, resizable-panels, input-otp, tanstack-table, dnd-kit) | Written anew for what shadcn uses of them |
| Class merging | At build time, so that no merger ships to the browser unless a class follows state |
| Code comments | None. Documentation is Markdown |
| React-only docs (Next.js install, react-hook-form, React 19) | Keep the page and its address where a StatoSphere counterpart exists and write that; otherwise `excluded` with a reason |
| Chat and AI | Left out: `docs/exclusions/chat.md` |

## Layout

| Path | Holds |
| --- | --- |
| `packages/ui` | `@statosphere/ui`: components, styles, hooks and lib as StatoSphere source |
| `packages/cli` | `@statosphere/ui-cli`: registry schema and engine, presets, and the commands (`init`, `add`, `diff`, `search`, `view`, `build`, `mcp` and the others) |
| `apps/www` | The website |
| `parity/` | The ledger, its generator and the checks |
| `bench/` | The size comparison with shadcn |
| `docs/conventions.md` | How a component is ported. Written by the foundation work and binding on everything after |

## Phases

| Phase | Work | Exit |
| --- | --- | --- |
| 0 Foundation | Monorepo, site skeleton, styles pipeline, icons, ledger, size bench, browser tests, conventions. Proved on Button, Dialog, Dropdown Menu, Select, Tabs, Combobox | The six pass parity, behaviour and size |
| 1 Components | The others, in families: forms, overlays, menus, navigation, layout, data and dates | Ledger: `ui`, `hooks`, `lib` done |
| 2 Website | Shell and docs engine first. Then docs text, examples, blocks, colours, themes, create, typeset, home, example apps, registry endpoints, search, feeds, `llms.txt` | Ledger: site done |
| 3 CLI and registry | Commands, schema, MCP, templates, skills | A new site made from the published package |
| 4 Proof | Side by side pictures with the reference, accessibility, keyboard, sizes, links, docs walk-through by an agent that has seen nothing | All of "Done means" |

## Working in parallel

`docs/parallel.md` holds the rules for each agent.

- Each agent has its own git worktree and owns the paths in its brief. It commits small, rebases on `master` and pushes to it.
- Shared files (conventions, styles pipeline, docs engine, `package.json`) have one owner. Others ask for a change.
- A fault or a missing ability of StatoSphere is not worked around. It goes to `docs/upstream/<slug>.md` with the smallest code that shows it, what was expected and what happened. The framework is fixed, a new version is published and the code is then written the straight way.
- An item is `done` when its check passes, not when someone says so.

## For the next version

Where a press still opens later than in Base UI 1.6.0:

- `DropdownMenuSubTrigger`, `ContextMenuSubTrigger` and `MenubarSubTrigger` with `openOnHover={false}` open at the click (`menu.ts`), those of Base UI at `mousedown`. A test in `shared.test.ts` has `preventDefault()` in `onClick` keep the submenu closed: decide first what a page is to call instead.
- The buttons of Menu, Select and Combobox open at `pointerdown` for a mouse only, so with a pen they open at the click. Base UI opens them at `mousedown`, which a pen sends too. `pointerdown` is no answer for a pen: it may start a scroll, and then no `mousedown` follows. Chromium lets a test press with a pen, see `combobox.test.ts`.

Closing a menu, a Dialog or a Sheet takes Chromium more passes than that of shadcn/ui: `upstream/chromium-passes-while-closing.md`.
