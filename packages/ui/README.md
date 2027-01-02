# @statosphere/ui

The components of [shadcn/ui](https://ui.shadcn.com) for [StatoSphere](https://www.statosphere.dev): the same names, looks and keyboard, compiled to HTML and CSS, with a small script only where the browser alone is not enough. No React.

They are StatoSphere source code. A StatoSphere site compiles them. They cannot be imported into a React, Vue or Svelte component.

## Set it up

You need StatoSphere 0.12.1 or later and Tailwind CSS 4. A new site can start with Tailwind:

```sh
npx create-stato-site@latest my-site --style tailwind
cd my-site
npm install statosphere@latest @statosphere/ui
```

Import the theme and one style at the top of your CSS file:

```css
@import "tailwindcss" source("./");
@import "@statosphere/ui/styles/ui.css";
@import "@statosphere/ui/styles/style-nova.css";
```

The paths are those of a file in `src/`. The styles are `nova`, `vega`, `maia`, `lyra`, `mira`, `luma`, `rhea` and `sera`. The class of the same name turns one on, in `src/pages/_layout.tsx`:

```tsx
<html lang="en" class="style-nova">
```

A site from `create-stato-site` has a dark layout with colors of its own. Give the page the colors of the theme, in the same file:

```tsx
<body class="flex min-h-screen flex-col bg-background font-sans leading-relaxed text-foreground">
```

In the CSS file, `color-scheme` is `dark` for the starter. Make it `light`:

```css
@layer base {
  :root {
    color-scheme: light;
  }
}
```

The header and the footer are the starter's too. Take them out, or write `text-muted-foreground` for `text-quiet`, `text-foreground` for `text-ink` and `border-border` for `border-line`.

Then use a component in a page:

```tsx
import { Button } from "@statosphere/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";

export default function Home() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hello</DialogTitle>
          <DialogDescription>This is a dialog of the browser.</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
```

Dark mode is the class `dark` on `<html>`.

`stato build` puts the styles of the components that you import into your CSS, and of what those import. `stato dev` has those of all components. When the build cannot tell which ones you use, it takes all of them and says why: [the guide](https://github.com/eDonec/statosphere-ui/blob/master/apps/www/content/docs/installation/manual.mdx#styles-of-the-components-you-use) has the cases. A site from version 0.1.0 or 0.1.1 has the line `@source "../node_modules/@statosphere/ui/src";`. Remove it to get the smaller CSS.

A site without Tailwind needs its plugin first: [the guide](https://github.com/eDonec/statosphere-ui/blob/master/apps/www/content/docs/installation/manual.mdx) has the config.

## What is in it

| Import | Gives |
| --- | --- |
| `@statosphere/ui/<component>` | A component, such as `button`, `dialog`, `select` or `calendar` |
| `@statosphere/ui/icons/<set>` | Icons of `lucide`, `tabler`, `hugeicons`, `phosphor` and `remixicon` |
| `@statosphere/ui/styles/*.css` | `ui.css` with the theme, the eight styles, `sonner.css` and `typeset.css` |
| `@statosphere/ui/lib/*`, `/hooks/*`, `/behaviours/*` | What the components are made of |

[The pages of the components](https://github.com/eDonec/statosphere-ui/tree/master/apps/www/content/docs/components) describe each one, with its parts and props.

The build warns with SS2060 when a component has more than 2 kB of script. Combobox, Select, the menus and the toasters do. `budgets: { component: 5120 }` in `stato.config.ts` accepts them.

`CodeBlock` needs `shiki` too: `npm install shiki`.

## Or own the files

[`@statosphere/ui-cli`](https://www.npmjs.com/package/@statosphere/ui-cli) copies components into your project as files you edit, in the way of shadcn's CLI. Both can be used in one site: [what each needs](https://github.com/eDonec/statosphere-ui/blob/master/apps/www/content/docs/installation/manual.mdx#use-both-ways).

## Browsers

Chrome and Edge 135, Firefox 147 and Safari 26.2. An optional script of 0.7 kB makes the dialogs work in older ones: see [browser support](https://github.com/eDonec/statosphere-ui/blob/master/docs/browser-support.md).

## Credit

The design, the anatomy, the styles and much of the text are the work of [shadcn](https://github.com/shadcn-ui/ui) and the contributors of shadcn/ui. Parts come from Sonner, Embla Carousel, React DayPicker, react-resizable-panels, cmdk, input-otp and Base UI. This is an independent port. It is not affiliated with or endorsed by them.

MIT, copyright eDonec and the authors named in `LICENSE`. The icons keep the licences of their sets, in `THIRD-PARTY-LICENSES.txt`.
