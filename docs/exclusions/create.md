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
| The examples of chat components in the preview | `docs/exclusions/chat.md`. The typeset content named Chat stays: it is plain rendered markdown |

## How the preview changes with no reload

The frame is one static page per item. A design is attributes on its `<html>`, and every look is static CSS that they select: `/preview/themes.css` for colours, radius and fonts, `/preview/styles.css` for the four styles the site does not carry. The page sends a preset code in a message, and a small script in the head of the frame turns it into attributes. The same script reads the address of the page before the first paint, so a shared address never flashes the default.

`/preview/styles.css` holds every class of its styles: Tailwind emits an `@utility` only for a class it finds, and `@reference` finds none.

## Waits

| What | For |
| --- | --- |
| In `calendar-example`: With Presets and the three date pickers | A live `selected` or `month` on `Calendar`: `docs/upstream/handler-given-as-fixed-prop.md` (0.8.0). They are finished, in `docs/held/calendar-example.tsx` |
| In `calendar-example`: Custom Days | Content of one's own in a day of `Calendar` |
| In `combobox-example`: the toast of Confirm in the dialog | An `onClick` on `DialogClose`: `docs/upstream/root-chosen-by-fixed-prop.md` |
| `chart-example` | `docs/exclusions/later.md` |

In the examples, dialogs open and close by themselves, with no state in the page: `open` on a root waits, as `docs/conventions.md` says. For the same reason the tabs of `dialog-example` have no select beside them on a narrow screen. The items of a dropdown in `sidebar-floating-example` are no links.
