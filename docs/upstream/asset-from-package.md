# A module cannot import a file of an npm package

StatoSphere 0.4.0. Severity: medium.

## Code

```tsx
import sans from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2";

export default () => <link rel="preload" href={sans} as="font" type="font/woff2" crossorigin="anonymous" />;
```

## Expected

The address of the file with its hash, as for `import poster from "./poster.jpg"`. In CSS the same path works: `url("@fontsource-variable/geist/files/geist-latin-wght-normal.woff2")` and `@import "@fontsource-variable/geist"`.

## What happened

`stato check` accepts it. `stato build` leaves the import of a package to Node, which cannot load the file:

```text
Loading the render entry failed: Unknown file extension ".woff2" for …/node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2
```

Only code of a package can stay outside of the server build. A file with an ending that the build treats as an asset has to go through it, wherever it comes from.

## What it blocks

The font of the site cannot be preloaded, so text is drawn in the fallback font first. A picture or a font from a package has to be copied into the site.
