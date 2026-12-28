# A component reached through a module of a plugin cannot pass a handler on by spread

StatoSphere 0.4.0. Severity: blocks. The site cannot be built while an example has a `<Button onClick={…}>`.

## Code

`src/one.tsx`

```tsx
function Plain({ children, ...props }: JSX.IntrinsicElements["button"]) {
  return (
    <button type="button" {...props}>
      {children}
    </button>
  );
}

export default function One() {
  let count = $state(0);
  return <Plain onClick={() => (count += 1)}>{count}</Plain>;
}
```

`src/pages/index.tsx`, with `declare module "all:examples" { export const One: () => JSX.Element }` in a `.d.ts`

```tsx
import { One } from "all:examples";

export default () => <main><One /></main>;
```

`stato.config.ts`

```ts
import { defineConfig } from "statosphere";

export default defineConfig({
  site: "https://example.com",
  esbuildPlugins: [
    {
      name: "all",
      setup(build) {
        build.onResolve({ filter: /^all:examples$/ }, ({ path }) => ({ path, namespace: "all" }));
        build.onLoad({ filter: /.*/, namespace: "all" }, () => ({ contents: 'export { default as One } from "./src/one";', loader: "js", resolveDir: process.cwd() }));
      },
    },
  ],
});
```

## Expected

The page builds, as it does with `import One from "../one"`.

## What happened

`stato check` accepts everything. `stato build` refuses the handler:

```text
SS1900  src/one.tsx:11:17
A handler passed as `onClick` to `<Plain>`, whose use of it the compiler cannot follow, is not supported.
```

With `import "../one";` added to the page, unused, the same build succeeds. So the component is known only when an import in a file leads to it, and not when the way goes through a module that a plugin wrote.

The same refusal comes for state given to such a component, as in `disabled={disabled ?? !carousel.canScrollPrev}` on `<Button>`.

## What it blocks

`docs:examples`, the module through which the documentation loads every example. `master` does not build since the first example with a handler on a `<Button>`: `shimmer-once`, `carousel-api`, `carousel-plugin`, and every later one.
