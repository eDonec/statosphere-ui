# A component reached through a virtual module loses its handlers and state

Severity: blocks. `statosphere` 0.4.0.

## Smallest code

`stato.config.ts`

```ts
import { defineConfig } from "statosphere";

export default defineConfig({
  site: "https://example.com",
  esbuildPlugins: [
    {
      name: "examples",
      setup(build) {
        const root = build.initialOptions.absWorkingDir ?? process.cwd();
        build.onResolve({ filter: /^site:examples$/ }, () => ({ path: "examples", namespace: "site" }));
        build.onLoad({ filter: /.*/, namespace: "site" }, () => ({
          contents: 'import count from "./src/examples/count"; export const examples = { count };',
          resolveDir: root,
          loader: "ts",
        }));
      },
    },
  ],
});
```

`src/button.tsx`

```tsx
export function Button({ children, ...props }: JSX.IntrinsicElements["button"]) {
  return <button {...props}>{children}</button>;
}
```

`src/examples/count.tsx`

```tsx
import { Button } from "../button";

export default function Count() {
  let n = $state(0);
  return (
    <div>
      <Button onClick={() => (n += 1)}>Add</Button>
      <output>{n}</output>
    </div>
  );
}
```

`src/pages/index.tsx`, beside a usual `_layout.tsx` and a `declare module "site:examples"`

```tsx
import { examples } from "site:examples";

export default function Page() {
  const Example = examples.count!;
  return <Example />;
}
```

## Expected

The page builds as it does when it imports `../examples/count` itself: 492 bytes of script.

## What happened

`stato check` accepts the site. `stato build` stops:

```text
SS1900  src/examples/count.tsx:7:15
A handler passed as `onClick` to `<Button>`, whose use of it the compiler cannot follow, is not supported.
```

A value from state in a prop, `disabled={!ready}`, is refused in the same way. The only difference between the two sites is the import that goes through the plugin. `check` and `build` should also agree, whatever the answer is.

It builds again as soon as any page also imports `../examples/count` itself, even in an export that nothing reads.

## Blocks

Every live example of the documentation: `docs:examples` in `apps/www/docs-engine/plugin.ts` is such a module. `shimmer-once` fails on it today, and so do all examples of the carousel, whose buttons take `disabled` and `onClick` from its state. Four examples of the code block and its page wait on the branch `code-block-page`.

## Until it is released

`apps/www/docs-engine/plugin.ts` writes the index of the examples to `docs-engine/examples.generated.ts`, a real file that git ignores, when the config is read and before each build. When StatoSphere follows components through modules of a plugin, the index goes back to the plugin module `docs:examples`.
