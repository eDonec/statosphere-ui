# `_redirects` has no line for the address without a slash

Open, for a version after 0.11.0.

Severity: low. StatoSphere 0.11.0, on Cloudflare Workers with static assets.

## Smallest code

```ts
export default defineConfig({ redirects: { "/movies/": "/films/" } });
```

Built with `--emit redirects`.

## Expected

`/movies` and `/movies/` both lead to `/films/`, as they do with the redirect pages.

## What happened

`_redirects` has only `/movies/ /films/ 301`. Cloudflare compares the path as it is written, and there is no folder `movies` any more that would add the slash, so `/movies` is a 404.

## What we do until then

The website is built without `--emit redirects`. Its redirects are pages, which work for both addresses in a browser. A tool such as curl that asks for `/llm/cli/` gets that page and not the Markdown: it has to ask for `/docs/cli.md`.
