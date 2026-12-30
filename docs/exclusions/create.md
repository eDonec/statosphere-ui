# What `/create` and `/typeset` leave out, and what answers in place of a server

The site is static, so nothing is computed when a page is requested.

| In shadcn's site | Here |
| --- | --- |
| `/init?preset=…`, which `init` reads | The CLI makes the same answer itself (`packages/cli/src/preset/init-url.ts`), from the codec and theme data the page uses. An address of ours with `/init?…` still works in the CLI, with no request |
| `/init/md`, instructions for an agent | The Prompt tab of Get Code holds them, with the choices in them. The command does the steps that the text lists |
| `/init/v0` and Open in v0 | v0 opens React components |
| `preset=random` on the server | The page picks when it opens |
| `/typeset.css`, read from disk per request | A static file made in the build |
| The base picker, `base` in the address | One base |
| The template grid, `template` | One template, `site`. `template=site-monorepo` stands for the monorepo switch |
| The framework list of `/typeset` | One way to load fonts, Fontsource |
| `preview`: Devtools, the testing baselines of typeset, `recipe` and `elements` | Shown in development only, or not offered at all |
| `chart-example` in the preview, and the charts in the cards of the two boards | `docs/exclusions/charts.md` |
| The examples of chat components in the preview | `docs/exclusions/chat.md`. The typeset content named Chat stays: it is plain rendered markdown |

## How the preview changes with no reload

The frame is one static page per item. A design is attributes on its `<html>`, and every look is static CSS that they select: `/preview/themes.css` for colours, radius and fonts, `/preview/styles.css` for the four styles the site does not carry. The page sends a preset code in a message, and a small script in the head of the frame turns it into attributes. The same script reads the address of the page before the first paint, so a shared address never flashes the default.

`/preview/styles.css` holds every class of its styles: Tailwind emits an `@utility` only for a class it finds, and `@reference` finds none.
