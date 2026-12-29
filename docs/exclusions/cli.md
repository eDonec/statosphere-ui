# Left out: the CLI

What shadcn's CLI has and `@statosphere/ui-cli` does not, with the reason. The cases of its test suite that go with these are excluded in `parity/tests` for the same reasons.

## Only for React and its frameworks

- Templates for Next.js, Vite, Astro, React Router, TanStack Start and Laravel, and the detection of these frameworks: a StatoSphere site is not built by them.
- `next/font` in the layout: StatoSphere has no such module. A font is installed from Fontsource and imported in the CSS file, as shadcn does outside Next.js.
- Rewriting `middleware.ts` to `proxy.ts`: a Next.js convention.
- Compiling items to `.jsx` and `.js` (`"tsx": false`): the StatoSphere compiler needs types. The field is read and the files stay TypeScript.
- `asChild` rewritten to `render`: there is one base here, whose parts take neither from the CLI.
- `migrate radix`, which joins the `@radix-ui/react-*` packages: no component imports them.
- `migrate cn`, which replaces `clsx` and `tailwind-merge` in projects older than the `cn` package: no such project of this port exists.
- Icons of the `new-york` style from Radix: that library is React only.

## One base

- `--base`, its prompt, and the `base` field of presets, `ui-sdk` included: the port has one base library. A `base` in the URL of a preset is ignored, and `base-nova` and `radix-nova` are both `nova`.
- The skill `migrate-radix-to-base`: it moves a project from one base to another. `rules/base-vs-radix.md` and `rules/ui-sdk.md` of the main skill go too, and `skills/statosphere-ui/rules/statosphere.md` holds what is true here.

## AI

- `rules/chat.md` of the skill and its evals on chat: chat is out of the port.
- The chat app that `v0` items add: chat is out of the port, see [chat.md](chat.md).

## Hosting

- Copying a template with `git`: the templates are in the package, so nothing is downloaded.
- `themes.css`, `themes/*.json` and `registries-legacy.json` in the public registry: they serve versions of shadcn's CLI older than this one.
- The registries of third parties in `registries.json`: the directory is out of the port. `registry add @name=<url>` adds any of them.
