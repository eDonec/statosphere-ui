# A live component reached only through a plugin's module is refused by the build, and not by the check

Severity: high. `statosphere` 0.4.0. It turns the build of the documentation site red.

## Smallest code

`src/button.tsx`

```tsx
export function Press({ class: look = "", ...props }: JSX.IntrinsicElements["button"]) {
  return <button {...props} class={look} />;
}
```

`src/demo.tsx`

```tsx
import { Press } from "./button";

export default function Demo() {
  let on = $state(false);
  return <div><Press aria-pressed={on} onClick={() => (on = !on)}>x</Press></div>;
}
```

`src/pages/index.tsx`

```tsx
import { examples } from "docs:examples";

const Demo = examples["demo"]!;

export default () => <main><Demo /></main>;
```

`stato.config.ts`: an esbuild plugin resolves `docs:examples` to a namespace of its own and loads it as

```js
import e0 from "C:/…/src/demo.tsx";
export const examples = { demo: e0 };
```

with `loader: "js"`. `docs:examples` is declared as `Record<string, () => JSX.Element>`.

## Expected

`Demo` is compiled like any other component. `stato check` passes, and so does `stato build`.

## What happened

`stato check` passes. `stato build` fails:

```
SS1900  src/demo.tsx:4:22
  State that reaches the prop `aria-pressed` of `<Press>` by a way the compiler does not follow is not supported.
SS1900  src/demo.tsx:4:40
  A handler passed as `onClick` to `<Press>`, whose use of it the compiler cannot follow, is not supported.
```

`Press` is a component the compiler follows without trouble elsewhere: the same code builds as soon as any page also has `import Demo from "../demo"` and uses it, even in an export that nothing reads. So it seems that what is known of `Press` comes only from modules that the pages reach by imports TypeScript can see, and that the import inside the plugin's module is not counted.

Two faults, then: the refusal, and a check that passes what the build refuses.

## Blocks

Every example with state or a handler on the documentation site, which reads its examples from `docs:examples`. On `master`, `apps/www/src/examples/shimmer-once.tsx` already stops the build. The examples `code-block-demo`, `code-block-actions`, `code-block-show-more` and `code-block-show-more-scroll`, and the page of the code block that shows them, wait on the branch `code-block-page`.
