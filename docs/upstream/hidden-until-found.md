# `hidden="until-found"` is written as `hidden`

Severity: high. `statosphere` 0.4.0. Wrong output without an error.

## Smallest code

```tsx
export default function Page() {
  return <div hidden="until-found">Text</div>;
}
```

## Expected

```html
<div hidden="until-found">Text</div>
```

`hidden` is an enumerated attribute. `true` and `""` are the hidden state, `"until-found"` is the other one. The types allow the string.

## What happened

```html
<div hidden>Text</div>
```

The same with a computed value and from a spread. The text is in the page and the search of the browser never finds it.

## Blocks

`hiddenUntilFound` of `CollapsibleContent`, until the panel was opened and closed once: the script then writes the attribute itself. The test `the page says until-found` of `packages/ui/test/browser/collapsible.test.ts` waits for it.

Still in 0.7.0: the page holds `<div hidden>Text</div>`.
