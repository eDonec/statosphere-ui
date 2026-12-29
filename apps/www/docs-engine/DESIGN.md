# The documentation engine

It turns `content/docs/**/*.mdx` into the pages under `/docs/`.

## How it works

`plugin.ts` is an esbuild plugin in `stato.config.ts`. It gives the site two modules and one stylesheet that exist only during a build:

| Module | Holds |
| --- | --- |
| `docs:content` | Every page: front matter, body, headings, plain text for the search, Markdown for the copy. And the groups of the sidebar, in the order of `meta.json` |
| `docs-engine/examples.generated.ts` | Every example component, by file name. A real file, ignored by git, that the plugin writes when the config is read and before each build. It goes back to a module `docs:examples` when StatoSphere follows components through modules of a plugin: `docs/upstream/virtual-module-loses-props.md` |
| `docs:palette.css` | One class for each colour of the four code themes |

`src/pages/docs/[...path].tsx` makes one page for each entry. No file is generated on disk, so there is nothing to leave out of git, and `stato dev` rebuilds when a document, an example or a component file changes.

A body is a list of HTML texts and parts. Text, lists, tables and code are HTML by the time the page renders. A part, such as `<Callout>`, is a StatoSphere component from `components/`, so a page ships only the script of the parts on it.

Parsed pages are kept in `node_modules/.cache/docs-engine/`. The key covers the document, the files it shows and the engine.

## Decisions

| Question | Decision |
| --- | --- |
| Why not a generator that writes `.tsx` pages | 200 more modules for the compiler, and a copy to keep in step. A page as data needs neither |
| MDX | `import`, `export`, spreads and expressions that compute are refused. Attributes take strings, numbers, booleans, arrays and objects. An icon is a name: `icon="info"` |
| Code | Shiki at build time, with shadcn's themes: `github-light-default` and `vesper` in prose, `github-light` and `github-dark` for sources. Colours are classes and not styles on each token, which makes the HTML smaller |
| Copying code | One listener on the article reads the text of the block. The text is not in the page a second time |
| Copy Page | Fetches the `.md` file of the page on click |
| Package manager, and command, package or manual | A store, reflected to `<html>`, so the chosen command shows before the first paint, on every page and in every tab |
| Previews | One file is both the live example and the code shown |
| RTL previews | The example is rendered once for each language at build time, with `$use(Translation)`. The selector shows one of them. No translation is sent as data |
| Three base libraries | One. `/docs/components/button/` is the address. `/docs/components/base/button`, and the same with `radix` and `aria`, are redirects |
| Links | `/docs/a` is written `/docs/a/`. A link to a page or a heading that does not exist stops the build |
| Breadcrumb | Not shown. shadcn has the component and its pages do not use it |
| Installing a component | `<Install name="button" />` writes the three tabs from the source of the component: what it is built on, and its code with the import paths that work outside the package. It is text before the page is parsed, so the Markdown copy has it too |
| Previews that are missing | `strict: false` in `stato.config.ts` lists missing examples, sources and links in `node_modules/.cache/docs-engine/problems.txt`, while components are still being written. Remove it when they are here, and set `links` back to `"error"` |
| Old addresses | `docsRedirects` sends the addresses of shadcn that have no page here to the page that took their place, when that page exists |
| Without script | Code is shown whole, both ways to install are shown, and buttons that need script are hidden |

## Writing a page

Front matter needs `title` and `description`, a changelog entry also `date`, and `origin: shadcn/ui` when it is theirs. Add the page to the `meta.json` of its folder: a page that is missing there stops the build.

Parts: `Callout`, `Steps`, `Step`, `Tabs`, `CodeTabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `LinkedCard`, `Image`, `Kbd`, `Button`, `Accordion` and its parts, `ComponentsList`, `ComponentPreview`, `ComponentSource`, `Install`.

Code blocks take `title="…"`, `showLineNumbers`, `{1,4-6}`, `/word/`, `collapsible` and `prompt`. A `bash` block that starts with `npm install`, `npm run`, `npm create` or `npx` becomes one block with a tab for each package manager.

## Checking the samples

`node docs-engine/samples.ts [part of an address]`, in `apps/www`, writes every `ts` and `tsx` block that has an `import` or an `export` to a site of its own and runs `stato check` on it. `@/components/ui/x` is read as `@statosphere/ui/x`. A block that is not a whole module says `fragment` after its language. shadcn's changelog is left out, because its code is React.

## Markdown copies and pictures

- `/docs/<page>.md` is what Copy Page copies and what `llms.txt` links to. shadcn's `/llm/<page>` is only the inner target of its `.md` addresses, so here it is a redirect to the `.md` file.
- The list of the changelog is no MDX file. Its Markdown is the list of the entries.
- Every page has a picture for links at `/og/docs/<page>.png`, drawn by `src/shell/picture.ts` from its title and description. Drawing takes about as long as the rest of the build, so a picture is kept in `node_modules/.cache/docs-engine/pictures` under a hash of what it shows.
- `test/docs.test.ts` checks all of this in a browser, with Copy Page read back from the clipboard.
