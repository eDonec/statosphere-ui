# `guide styles` names lists, and a condition leaves a `<template>` too

Severity: low, documentation. StatoSphere 0.8.2.

The line reads "A list of a live component may hold a `<template>` beside its rows, so `:last-child` may not match the last row." In `<tbody>{rows.map(…)}{rows.length === 0 && <tr>…</tr>}</tbody>` I looked for the fault in the list. It was the condition that is off: its `<template>` is the last child, so the last row kept its line.

What would have helped: "A list or a condition of a live component may keep a `<template>` beside or in place of its elements, also while the condition is off. `:first-child`, `:last-child`, `:only-child`, `:nth-child()`, `:empty` and `+` see it." Where the siblings have different tags, `:last-of-type` is another question than `:last-child`; `:nth-last-child(1 of :where(:not(template, script)))` asks the same one, with the same weight.

Prose styles such as `> :first-child` and `h1 + *` meet it as well.

With Tailwind, `space-x-*`, `space-y-*`, `divide-x-*` and `divide-y-*` ask for `:last-child` too, without showing it. `first:` and `last:` can be told once for a whole site:

```css
@custom-variant first (&:nth-child(1 of :where(:not(template, script))));
@custom-variant last (&:nth-last-child(1 of :where(:not(template, script))));
```

The styles that `create-stato-site --style tailwind` writes could hold these two lines.
