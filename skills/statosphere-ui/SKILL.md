---
name: statosphere-ui
description: 'Manages StatoSphere UI components and projects (the port of shadcn/ui to StatoSphere): adding, searching, fixing, debugging, styling, and composing UI. Provides project context, component docs, and usage examples. Applies when working with @statosphere/ui, stato-ui, component registries, presets, --preset codes, or a StatoSphere site with a components.json file. Also triggers for "stato-ui init", "create a site with --preset", "switch to --preset", and for building a design system or applying a DESIGN.md or brand spec to StatoSphere UI.'
user-invocable: false
allowed-tools: Bash(npx @statosphere/ui-cli@latest *), Bash(pnpm dlx @statosphere/ui-cli@latest *), Bash(bunx --bun @statosphere/ui-cli@latest *), Bash(npx statosphere *)
---

# StatoSphere UI

A framework for building ui, components and design systems for StatoSphere sites. Components are added as source code to the user's project via the CLI. The names, parts and classes are those of shadcn/ui; the code is StatoSphere, not React.

> **IMPORTANT:** Run all CLI commands using the project's package runner: `npx @statosphere/ui-cli@latest`, `pnpm dlx @statosphere/ui-cli@latest`, or `bunx --bun @statosphere/ui-cli@latest`, based on the project's lockfile. Examples below use `npx @statosphere/ui-cli@latest` but substitute the correct runner for the project.

## Current Project Context

```json
!`npx @statosphere/ui-cli@latest info --json`
```

The JSON above contains the project config and installed components. Use `npx @statosphere/ui-cli@latest docs <component>` to get documentation and example URLs for any component.

## Principles

1. **Use existing components first.** Use `npx @statosphere/ui-cli@latest search` to check registries before writing custom UI. Without a registry it searches all that `components.json` has.
2. **Compose, don't reinvent.** Settings page = Tabs + Card + form controls. Dashboard = Sidebar + Card + Table.
3. **Use built-in variants before custom styles.** `variant="outline"`, `size="sm"`, etc.
4. **Use semantic colors.** `bg-primary`, `text-muted-foreground`. Never raw values like `bg-blue-500`.
5. **Ship no script without a reason.** A component is HTML until it has state, a handler or an effect. Prefer what the browser does: `required`, `<dialog>`, a link.

## Critical Rules

These rules are **always enforced**. Each links to a file with Incorrect/Correct code pairs.

### StatoSphere, Not React → [statosphere.md](./rules/statosphere.md)

- **Run `npx statosphere guide` before the first component of a session.** It is the documentation of the framework, and `npx statosphere guide <topic>` or an error code gives the rest. `guide react` maps each React habit.
- **`class` and `for`**, never `className` or `htmlFor`. A text field uses `onInput`, not `onChange`.
- **State is a variable.** `let open = $state(false)`, then `open = true`. No hooks, no setters, no `"use client"`, no imports from `react`.
- **A value made from state is `$derived(…)`.** The component body runs once, at build time.
- **Custom triggers use `render`.** `<DialogTrigger render={<Button variant="outline" />}>`. There is no `asChild`.
- **A link that looks like a button is an `<a>` with `buttonVariants()`.** An `<a>` in a `Button` gets the role of a button.
- **Run `npx statosphere check` after each change.** It reports type and compiler errors together.

### Styling & Tailwind → [styling.md](./rules/styling.md)

- **`class` for layout, not styling.** Never override component colors or typography.
- **No `space-x-*` or `space-y-*`.** Use `flex` with `gap-*`. For vertical stacks, `flex flex-col gap-*`.
- **Use `size-*` when width and height are equal.** `size-10` not `w-10 h-10`.
- **Use `truncate` shorthand.** Not `overflow-hidden text-ellipsis whitespace-nowrap`.
- **No manual `dark:` color overrides.** Use semantic tokens (`bg-background`, `text-muted-foreground`).
- **`cn()` for fixed classes, an array for classes that follow state.** `cn()` on state sends the class merger to the browser.
- **No manual `z-index` on overlay components.** Dialog, Sheet, Popover, etc. are in the browser's top layer.

### Forms & Inputs → [forms.md](./rules/forms.md)

- **Forms use `FieldGroup` + `Field`.** Never use raw `div` with `space-y-*` or `grid gap-*` for form layout.
- **`InputGroup` uses `InputGroupInput`/`InputGroupTextarea`.** Never raw `Input`/`Textarea` inside `InputGroup`.
- **Buttons inside inputs use `InputGroup` + `InputGroupAddon` + `InputGroupButton`.**
- **Option sets (2–7 choices) use `ToggleGroup`.** Don't loop `Button` with manual active state.
- **`FieldSet` + `FieldLegend` for grouping related checkboxes/radios.** Don't use a `div` with a heading.
- **Field validation uses `data-invalid` + `aria-invalid`.** `data-invalid` on `Field`, `aria-invalid` on the control. For disabled: `data-disabled` on `Field`, `disabled` on the control.

### Component Structure → [composition.md](./rules/composition.md)

- **Items always inside their Group.** `SelectItem` → `SelectGroup`. `DropdownMenuItem` → `DropdownMenuGroup`. `CommandItem` → `CommandGroup`.
- **Dialog, Sheet, and Drawer always need a Title.** `DialogTitle`, `SheetTitle`, `DrawerTitle` required for accessibility. Use `class="sr-only"` if visually hidden.
- **Use full Card composition.** `CardHeader`/`CardTitle`/`CardDescription`/`CardContent`/`CardFooter`. Don't dump everything in `CardContent`.
- **Button has no `isPending`/`isLoading`.** Compose with `Spinner` + `data-icon` + `disabled`.
- **`TabsTrigger` must be inside `TabsList`.** Never render triggers directly in `Tabs`.
- **`Avatar` always needs `AvatarFallback`.** For when the image fails to load.

### Use Components, Not Custom Markup → [composition.md](./rules/composition.md)

- **Use existing components before custom markup.** Check if a component exists before writing a styled `div`.
- **Callouts use `Alert`.** Don't build custom styled divs.
- **Empty states use `Empty`.** Don't build custom empty state markup.
- **Notifications use the `toast` component.** Don't build a custom corner popup.
- **Use `Separator`** instead of `<hr>` or `<div class="border-t">`.
- **Use `Skeleton`** for loading placeholders. No custom `animate-pulse` divs.
- **Use `Badge`** instead of custom styled spans.

### Icons → [icons.md](./rules/icons.md)

- **Icons in `Button` use `data-icon`.** `data-icon="inline-start"` or `data-icon="inline-end"` on the icon.
- **No sizing classes on icons inside components.** Components handle icon sizing via CSS. No `size-4` or `w-4 h-4`.
- **Icons come from `@statosphere/ui/icons/<library>`.** Not from `lucide-react` or another React package.

### CLI

- **Never decode preset codes or build preset URLs manually.** Use `npx @statosphere/ui-cli@latest preset decode <code>`, `preset url <code>`, or `preset open <code>`. For project-aware preset detection, use `npx @statosphere/ui-cli@latest preset resolve`.
- **Apply preset codes directly with the CLI.** Use `npx @statosphere/ui-cli@latest apply <code>` for existing projects, or `npx @statosphere/ui-cli@latest init --preset <code>` when initializing.

## Key Patterns

These are the most common patterns that differentiate correct StatoSphere UI code. For edge cases, see the linked rule files above.

```tsx
// Form layout: FieldGroup + Field, not div + Label.
<FieldGroup>
  <Field>
    <FieldLabel for="email">Email</FieldLabel>
    <Input id="email" />
  </Field>
</FieldGroup>

// Validation: data-invalid on Field, aria-invalid on the control.
<Field data-invalid>
  <FieldLabel for="email">Email</FieldLabel>
  <Input id="email" aria-invalid />
  <FieldError>Invalid email.</FieldError>
</Field>

// Icons in buttons: data-icon, no sizing classes.
<Button>
  <SearchIcon data-icon="inline-start" />
  Search
</Button>

// Custom trigger: render, not asChild.
<DialogTrigger render={<Button variant="outline" />}>Edit</DialogTrigger>

// Spacing: gap-*, not space-y-*.
<div class="flex flex-col gap-4">  // correct
<div class="space-y-4">           // wrong

// Equal dimensions: size-*, not w-* h-*.
<Avatar class="size-10">   // correct
<Avatar class="w-10 h-10"> // wrong

// Status colors: Badge variants or semantic tokens, not raw colors.
<Badge variant="secondary">+20.1%</Badge>    // correct
<span class="text-emerald-600">+20.1%</span> // wrong
```

## Component Selection

| Need                       | Use                                                                                                 |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| Button/action              | `Button` with appropriate variant                                                                   |
| Form inputs                | `Input`, `Select`, `Combobox`, `Switch`, `Checkbox`, `RadioGroup`, `Textarea`, `InputOTP`, `Slider` |
| Toggle between 2–5 options | `ToggleGroup` + `ToggleGroupItem`                                                                   |
| Data display               | `Table`, `Card`, `Badge`, `Avatar`                                                                  |
| Navigation                 | `Sidebar`, `NavigationMenu`, `Breadcrumb`, `Tabs`, `Pagination`                                     |
| Overlays                   | `Dialog` (modal), `Sheet` (side panel), `Drawer` (bottom sheet), `AlertDialog` (confirmation)       |
| Feedback                   | `toast`, `Alert`, `Progress`, `Skeleton`, `Spinner`                                                 |
| Command palette            | `CommandDialog` with `Command` in it                                                                |
| Layout                     | `Card`, `Separator`, `Resizable`, `ScrollArea`, `Accordion`, `Collapsible`                          |
| Empty states               | `Empty`                                                                                             |
| Menus                      | `DropdownMenu`, `ContextMenu`, `Menubar`                                                            |
| Tooltips/info              | `Tooltip`, `HoverCard`, `Popover`                                                                   |

Run `npx @statosphere/ui-cli@latest search @statosphere -t ui` for what the registry has today. There are no chat components.

## Key Fields

The injected project context contains these key fields:

- **`config.aliases`** → use the actual alias prefix for imports (e.g. `@/`, `~/`), never hardcode.
- **`project.tailwindCss`** → the global CSS file where custom CSS variables are defined. Always edit this file, never create a new one.
- **`project.framework`** → `StatoSphere`, or `Manual` when the project does not depend on `statosphere`. Components only compile in the first.
- **`config.style`** → component visual treatment (e.g. `nova`, `vega`).
- **`config.iconLibrary`** → determines icon imports: `@statosphere/ui/icons/lucide` for `lucide`, `@statosphere/ui/icons/tabler` for `tabler`, etc. Never assume `lucide`.
- **`config.resolvedPaths`** → exact file-system destinations for components, utils, hooks, etc.
- **`components`** → the components that are installed.
- **`preset`** → resolved preset code and values for the current project. Use `npx @statosphere/ui-cli@latest preset resolve --json` when you only need preset information.

`config` and `preset` are `null` until `init` has run. See [cli.md, `info` command](./cli.md) for the full field reference.

## Component Docs, Examples, and Usage

Run `npx @statosphere/ui-cli@latest docs <component>` to get the URLs for a component's documentation and examples. Fetch these URLs to get the actual content.

```bash
npx @statosphere/ui-cli@latest docs button dialog select
```

**When creating, fixing, debugging, or using a component, always run `npx @statosphere/ui-cli@latest docs` and fetch the URLs first.** This ensures you're working with the correct API and usage patterns rather than guessing. Examples on ui.shadcn.com are React: the composition carries over, the code does not.

An installed component is a file of the project. Read it when the docs leave a question open.

## Workflow

1. **Get project context.** Already injected above. Run `npx @statosphere/ui-cli@latest info` again if you need to refresh.
2. **Check installed components first.** Before running `add`, always check the `components` list from project context or list the `resolvedPaths.ui` directory. Don't import components that haven't been added, and don't re-add ones already installed.
3. **Find components.** `npx @statosphere/ui-cli@latest search`.
4. **Get docs and examples.** Run `npx @statosphere/ui-cli@latest docs <component>` to get URLs, then fetch them. Use `npx @statosphere/ui-cli@latest view` to browse registry items you haven't installed. To preview changes to installed components, use `npx @statosphere/ui-cli@latest add --diff`.
5. **Install or update.** `npx @statosphere/ui-cli@latest add`. When updating existing components, use `--dry-run` and `--diff` to preview changes first (see [Updating Components](#updating-components) below).
6. **Fix imports in third-party components.** After adding components from other registries, check the added non-UI files for hardcoded import paths like `@/components/ui/...`. These may not match the project's actual aliases. Use `npx @statosphere/ui-cli@latest info` to get the correct `ui` alias (e.g. `@workspace/ui/components`) and rewrite the imports accordingly.
7. **Port React items.** A registry made for shadcn/ui serves React code. The CLI installs it, and the compiler refuses its hooks. Rewrite the added files by [statosphere.md](./rules/statosphere.md), or use an item of this registry instead. Tell the user which you did.
8. **Review added components.** After adding a component or block from any registry, **always read the added files and verify they are correct**. Check for missing sub-components (e.g. `SelectItem` without `SelectGroup`), missing imports, incorrect composition, or violations of the [Critical Rules](#critical-rules). Also replace any icon imports with the project's `iconLibrary` from the project context. Fix all issues before moving on.
9. **Registry must be explicit.** When the user asks to add a block or component, **do not guess the registry**. If no registry is specified (e.g. user says "add a login block" without specifying `@statosphere`, `@acme`, `owner/repo`, etc.), ask which registry to use. Never default to a registry on behalf of the user.
10. **Verify.** Run `npx statosphere check`, then `npx statosphere build`. `npx statosphere look` opens each built page in a browser and reports errors.
11. **Switching presets.** Ask the user first: **overwrite**, **partial**, **merge**, or **skip**?
    - **Inspect current preset**: `npx @statosphere/ui-cli@latest preset resolve`. Use `--json` when you need structured values.
    - **Inspect incoming preset**: `npx @statosphere/ui-cli@latest preset decode <code>`. Use `preset url <code>` or `preset open <code>` to share or open the preset builder.
    - **Overwrite**: `npx @statosphere/ui-cli@latest apply <code>`. Overwrites detected components, fonts, and CSS variables.
    - **Partial**: `npx @statosphere/ui-cli@latest apply <code> --only theme,font`. Updates only the selected preset parts without reinstalling UI components. Supported values are `theme` and `font`; comma-separated combinations are allowed. `icon` is intentionally not supported, because icon changes may require full component reinstall and transforms.
    - **Merge**: `npx @statosphere/ui-cli@latest init --preset <code> --force --no-reinstall`, then run `npx @statosphere/ui-cli@latest info` to list installed components, then for each installed component use `--dry-run` and `--diff` to [smart merge](#updating-components) it individually.
    - **Skip**: `npx @statosphere/ui-cli@latest init --preset <code> --force --no-reinstall`. Only updates config and CSS, leaves components as-is.
    - **Important**: Always run preset commands inside the user's project directory. `apply` only works in an existing project with a `components.json` file.

## Design Systems from DESIGN.md

When the user asks for a design system from a `DESIGN.md` (or a brand spec), with or without a preset, follow [design-system.md](./design-system.md) end to end:

1. `init --preset <code> --name <site> --no-monorepo -y`. Without a preset code, pick the closest style and pass `--preset <style>`. Then `add --all -y`.
2. Read the DESIGN.md frontmatter, Do's and Don'ts, and Known Gaps before editing.
3. Map its tokens onto the CSS variables in `project.tailwindCss`. Pin the radius scale, shadows, fonts and `type-*` utilities.
4. Restyle components by editing their `looks`. Change control heights together.
5. Build the design system page per [design-system-page.md](./design-system-page.md): contrast-checked color roles, type specimens, pinned state matrices, edge cases, do/don't pairs, recipes. Check coverage with `scripts/showcase-coverage.mjs`.
6. Verify: `statosphere check`, `statosphere build`, `statosphere look`, loads at the top, no horizontal overflow, dark mode.

## Updating Components

When the user asks to update a component from upstream while keeping their local changes, use `--dry-run` and `--diff` to intelligently merge. **NEVER fetch raw files from GitHub manually. Always use the CLI.**

1. Run `npx @statosphere/ui-cli@latest add <component> --dry-run` to see all files that would be affected.
2. For each file, run `npx @statosphere/ui-cli@latest add <component> --diff <file>` to see what changed upstream vs local.
3. Decide per file based on the diff:
   - No local changes → safe to overwrite.
   - Has local changes → read the local file, analyze the diff, and apply upstream updates while preserving local modifications.
   - User says "just update everything" → use `--overwrite`, but confirm first.
4. **Never use `--overwrite` without the user's explicit approval.**

## Quick Reference

```bash
# Create a new site.
npx @statosphere/ui-cli@latest init --name my-site --preset nova
npx @statosphere/ui-cli@latest init --name my-site --preset a2r6bw

# Create a design system site (then follow design-system.md).
npx @statosphere/ui-cli@latest init --name my-ds --preset b0 --no-monorepo -y
npx @statosphere/ui-cli@latest init --name my-ds --preset maia --no-monorepo -y
npx @statosphere/ui-cli@latest add --all -y

# Create a monorepo project.
npx @statosphere/ui-cli@latest init --name my-site --preset nova --monorepo

# Initialize an existing site.
npx @statosphere/ui-cli@latest init --preset nova
npx @statosphere/ui-cli@latest init --defaults  # shortcut: --template=site --preset=nova

# Apply a preset to an existing project.
npx @statosphere/ui-cli@latest apply a2r6bw
npx @statosphere/ui-cli@latest apply a2r6bw --only theme
npx @statosphere/ui-cli@latest apply a2r6bw --only font
npx @statosphere/ui-cli@latest apply a2r6bw --only theme,font

# Inspect preset codes and project preset state.
npx @statosphere/ui-cli@latest preset decode a2r6bw
npx @statosphere/ui-cli@latest preset url a2r6bw
npx @statosphere/ui-cli@latest preset open a2r6bw
npx @statosphere/ui-cli@latest preset resolve
npx @statosphere/ui-cli@latest preset resolve --json

# Add components.
npx @statosphere/ui-cli@latest add button card dialog
npx @statosphere/ui-cli@latest add @acme/shimmer-button
npx @statosphere/ui-cli@latest add owner/repo/item
npx @statosphere/ui-cli@latest add --all

# Preview changes before adding/updating.
npx @statosphere/ui-cli@latest add button --dry-run
npx @statosphere/ui-cli@latest add button --diff button.tsx
npx @statosphere/ui-cli@latest add @acme/form --view button.tsx
npx @statosphere/ui-cli@latest add owner/repo/item --dry-run

# Search registries.
npx @statosphere/ui-cli@latest search @statosphere -q "sidebar"
npx @statosphere/ui-cli@latest search @acme -q "stats"
npx @statosphere/ui-cli@latest search owner/repo -q "login"
npx @statosphere/ui-cli@latest search                               # all configured registries
npx @statosphere/ui-cli@latest search @statosphere -q "menu" -t ui  # filter by item type

# Get component docs and example URLs.
npx @statosphere/ui-cli@latest docs button dialog select

# View registry item details (for items not yet installed).
npx @statosphere/ui-cli@latest view @statosphere/button
npx @statosphere/ui-cli@latest view owner/repo/item
```

**Named presets:** `nova`, `vega`, `maia`, `lyra`, `mira`, `luma`, `rhea`, `sera`
**Template:** `site` (supports `--monorepo`)
**Preset codes:** Version-prefixed base62 strings (e.g. `a2r6bw` or `b0`), from [ui.statosphere.dev](https://ui.statosphere.dev). Codes from ui.shadcn.com work too.

## Detailed References

- [rules/statosphere.md](./rules/statosphere.md): StatoSphere instead of React: state, handlers, `render`, links as buttons, Select, ToggleGroup, Slider, Tabs, charts, porting a React item
- [rules/forms.md](./rules/forms.md): FieldGroup, Field, InputGroup, ToggleGroup, FieldSet, validation states
- [rules/composition.md](./rules/composition.md): Groups, overlays, Card, Tabs, Avatar, Alert, Empty, Toast, Separator, Skeleton, Badge, Button loading
- [rules/icons.md](./rules/icons.md): data-icon, icon sizing, icons as components
- [rules/styling.md](./rules/styling.md): Semantic colors, variants, class, spacing, size, truncate, dark mode, cn(), z-index
- [cli.md](./cli.md): Commands, flags, presets, templates
- [registry.md](./registry.md): Authoring source registries, `include`, item definitions, dependencies, GitHub registry rules
- [mcp.md](./mcp.md): The MCP server: setup, tools, registries
- [customization.md](./customization.md): Theming, CSS variables, extending components
- [design-system.md](./design-system.md): DESIGN.md (with or without a preset) to a themed site: style picking, token mapping, radius, fonts, type scale, control heights, showcase traps, verification
- [design-system-page.md](./design-system-page.md): What goes on a design system page and how: foundations, component tiers, pinned state matrices, contrast pairs, edge cases, do/don't, recipes
