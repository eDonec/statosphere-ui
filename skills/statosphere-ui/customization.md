# Customization & Theming

Components reference semantic CSS variable tokens. Change the variables to change every component.

## Contents

- How it works (CSS variables → Tailwind utilities → components)
- Color variables and OKLCH format
- Dark mode setup
- Changing the theme (presets, CSS variables)
- Adding custom colors
- Border radius
- Customizing components (variants, class, wrappers)
- Checking for updates

---

## How It Works

1. CSS variables defined in `:root` (light) and `.dark` (dark mode).
2. Tailwind maps them to utilities: `bg-primary`, `text-muted-foreground`, etc.
3. Components use these utilities — changing a variable changes all components that reference it.

---

## Color Variables

Most colors follow the `name` / `name-foreground` convention. The base variable is for backgrounds, `-foreground` is for text/icons on that background.

| Variable                                     | Purpose                          |
| -------------------------------------------- | -------------------------------- |
| `--background` / `--foreground`              | Page background and default text |
| `--card` / `--card-foreground`               | Card surfaces                    |
| `--primary` / `--primary-foreground`         | Primary buttons and actions      |
| `--secondary` / `--secondary-foreground`     | Secondary actions                |
| `--muted` / `--muted-foreground`             | Muted/disabled states            |
| `--accent` / `--accent-foreground`           | Hover and accent states          |
| `--popover` / `--popover-foreground`         | Menus, popovers and dialogs      |
| `--destructive`                              | Error and destructive actions    |
| `--border`                                   | Default border color             |
| `--input`                                    | Form input borders               |
| `--ring`                                     | Focus ring color                 |
| `--chart-1` through `--chart-5`              | Chart/data visualization         |
| `--sidebar-*`                                | Sidebar-specific colors          |

Colors use OKLCH: `--primary: oklch(0.205 0 0)` where values are lightness (0–1), chroma (0 = gray), and hue (0–360).

---

## Dark Mode

Class-based toggle via `.dark` on the root element. A static page is the same for everyone, so a script in `<head>` sets the class before the first paint. A project made with `init --name` has it: `themeScript` in `src/theme/script.ts`, used in `src/pages/_layout.tsx`, and the `d` key to switch. There is no provider.

A switch in the page sets the class and keeps the choice:

```tsx
import { MoonIcon, SunIcon } from "@statosphere/ui/icons/lucide"

import { Button } from "@/components/ui/button"

function toggleTheme() {
  const dark = document.documentElement.classList.toggle("dark")
  document.documentElement.classList.toggle("light", !dark)
  localStorage.setItem("theme", dark ? "dark" : "light")
}

export function ModeToggle() {
  return (
    <Button variant="outline" size="icon" onClick={toggleTheme}>
      <SunIcon class="dark:hidden" />
      <MoonIcon class="hidden dark:block" />
      <span class="sr-only">Toggle theme</span>
    </Button>
  )
}
```

For a site without the script, follow https://ui.statosphere.dev/docs/dark-mode.

---

## Changing the Theme

```bash
# Apply a preset code from ui.statosphere.dev.
npx @statosphere/ui-cli@latest apply --preset a2r6bw

# Positional shorthand also works.
npx @statosphere/ui-cli@latest apply a2r6bw

# Switch to a named preset and overwrite existing components.
npx @statosphere/ui-cli@latest apply --preset nova

# Preserve existing components instead.
npx @statosphere/ui-cli@latest init --preset nova --force --no-reinstall

# Use a custom theme URL.
npx @statosphere/ui-cli@latest apply --preset "https://ui.statosphere.dev/init?style=nova&theme=blue&..."
```

Or edit CSS variables directly in the global CSS file.

---

## Adding Custom Colors

Add variables to the file at `project.tailwindCss` from `npx @statosphere/ui-cli@latest info` (typically `src/styles.css`). Never create a new CSS file for this.

```css
/* 1. Define in the global CSS file. */
:root {
  --warning: oklch(0.84 0.16 84);
  --warning-foreground: oklch(0.28 0.07 46);
}
.dark {
  --warning: oklch(0.41 0.11 46);
  --warning-foreground: oklch(0.99 0.02 95);
}
```

```css
/* 2. Register with Tailwind (@theme inline). */
@theme inline {
  --color-warning: var(--warning);
  --color-warning-foreground: var(--warning-foreground);
}
```

```tsx
// 3. Use in components.
<div class="bg-warning text-warning-foreground">Warning</div>
```

---

## Border Radius

`--radius` controls border radius globally. Components derive values from it (`rounded-lg` = `var(--radius)`, `rounded-md` = `calc(var(--radius) * 0.8)`, `rounded-xl` = `calc(var(--radius) * 1.4)`).

When a brand spec defines its own radius scale, pin each step in `@theme inline` (`--radius-sm` … `--radius-4xl`) instead of deriving from `--radius`. See [design-system.md](./design-system.md#radius).

---

## Customizing Components

See also: [rules/styling.md](./rules/styling.md) for Incorrect/Correct examples.

Prefer these approaches in order:

### 1. Built-in variants

```tsx
<Button variant="outline" size="sm">
  Click
</Button>
```

### 2. Tailwind classes via `class`

```tsx
<Card class="mx-auto max-w-md">...</Card>
```

### 3. Add a new variant

Edit the component source and add the variant to its `looks`. `buttonVariants`, the types and the component all read that map:

```tsx
// components/ui/button.tsx
const looks = {
  variant: {
    warning: "bg-warning text-warning-foreground hover:bg-warning/90",
  },
}
```

### 4. Wrapper components

Compose StatoSphere UI primitives into higher-level components:

```tsx
import type { Children } from "statosphere"

export function ConfirmDialog({
  trigger,
  title,
  description,
  children,
}: {
  trigger: Children
  title: string
  description: string
  children: Children
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          {children}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
```

The action comes in as `children`, so that the component stays without script and only the button that acts is live:

```tsx
<ConfirmDialog trigger="Delete" title="Delete the file?" description="This cannot be undone.">
  <AlertDialogAction onClick={remove}>Delete</AlertDialogAction>
</ConfirmDialog>
```

A component that takes a handler is live and needs one element as its root. `AlertDialog` renders none.

---

## Checking for Updates

```bash
npx @statosphere/ui-cli@latest add button --diff
```

To preview exactly what would change before updating, use `--dry-run` and `--diff`:

```bash
npx @statosphere/ui-cli@latest add button --dry-run        # see all affected files
npx @statosphere/ui-cli@latest add button --diff button.tsx # see the diff for a specific file
```

See [Updating Components in SKILL.md](./SKILL.md#updating-components) for the full smart merge workflow.
