# A file route cannot take a `[param]`

StatoSphere 0.4.0. Severity: high.

## Code

`src/pages/docs/[...path].md.ts`

```ts
const texts: Record<string, string> = { "installation": "# Installation", "forms/next": "# Forms" };

export const paths = () => Object.keys(texts).map((path) => ({ params: { path }, props: { path } }));

export default ({ props }: { props: { path: string } }) => texts[props.path] ?? "";
```

## Expected

`/docs/installation.md` and `/docs/forms/next.md`, one file for each entry of `paths`, as a `.tsx` page with the same name part gives one page for each entry. The function gets `params` and `props` beside the `site` and `routes` it gets today.

## What happened

`stato check` accepts the file. `stato build` takes `[...path]` as a plain name and calls the function once, without `props`:

```text
Rendering the route `/docs/[...path].md` (src/pages/docs/[...path].md.ts) failed: Cannot read properties of undefined (reading 'path')
```

The guide says it under "Other files": "Its name takes no `[param]`". So this is a missing ability and not a fault. That the build goes on with a file called `[...path].md` when the function does not throw is a fault: it should be refused.

## What it blocks

- `/docs/<page>.md` and `/llm/<page>`, the Markdown copy of about 200 pages. "Copy page", "View as Markdown" and `llms.txt` lead there.
- The registry: `/r/styles/<style>/<item>.json`, thousands of files from one function.
- Open Graph pictures, one for each page.

The only other way is a program that writes one `.ts` file for each address into `src/pages/`.
