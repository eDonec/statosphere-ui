# A list or a condition leaves an element among its siblings

Open in the local build 456d2973b of 0.10.0: a question on the design. The guide now says what the `<template>` does to selectors.

Severity: medium, a question on the design. StatoSphere 0.8.4, for after 0.9.1.

## Smallest code

```tsx
export function Rows() {
  let more = $state(false);
  return (
    <table>
      <tbody>
        <tr><td>One</td></tr>
        <tr><td>Two</td></tr>
        {more && <tr><td>Three</td></tr>}
      </tbody>
      <tfoot><tr><td><button type="button" onClick={() => (more = !more)}>More</button></td></tr></tfoot>
    </table>
  );
}
```

```css
tr:last-child { border-bottom: 0 }
```

## Expected

"Two" is the last row while the condition is off, as with React, which leaves nothing there.

## What happened

A `<template data-t>` stands behind "Two", so no row matches `:last-child`. What the browser holds in such a `<tbody>` with a condition before and one behind the rows:

| Moment | Children |
| --- | --- |
| built page, conditions off | `template` (with the row in it), `tr`, `tr`, `template` (with the row in it) |
| on | `tr`, `tr`, `tr`, `tr` |
| off again | `template` (empty), `tr`, `tr`, `template` (empty) |

`:first-child`, `:last-child`, `:only-child`, `:nth-child()`, `:empty` and `+` all see it. With Tailwind that is `first:`, `last:`, `only:`, `odd:`, `even:`, `empty:`, `space-*` and `divide-*`.

## The question

Could a comment node stand there? No selector sees a comment. Off again, the `<template>` holds nothing and only keeps the place. In the built page it also holds the markup of the row, which would need another home, such as a `<template>` where no sibling is counted. That is the part we cannot judge from outside.

## What it costs to live with it

We defined Tailwind's five variants anew, with `:nth-last-child(1 of :where(:not(template, script)))` for `last:`. The right row now has the look, but the browser restyles all siblings where `:last-child` restyles two. `space-*` and `divide-*` cannot be replaced that way, and each user without our styles meets the fault.

The Data Table page of the docs with 1000 rows, time of the style step in Chromium, `:last-child` (wrong row) against the new form:

| Step | `:last-child` | New form |
| --- | --- | --- |
| add a row at the end | 11 ms, 32 elements | 199 ms, 3032 elements |
| filter from 1000 to 100 rows | 2 ms, 6 elements | 21 ms, 310 elements |

The rows of this table were copied by hand into the page. In a demo whose component makes its 1000 rows, a row added at the end restyles about 2,000 elements with the new form.

A comment would give both the right row and the small cost. A plain table of 1000 rows, one row added at the end, median of 7 in Chromium:

| Behind the rows | Selector | Right row | Style |
| --- | --- | --- | --- |
| comment | `tr:last-child` | yes | 0.11 ms, 8 elements |
| `<template>` | `tr:last-child` | no | 0.08 ms, 4 elements |
| `<template>` | `tr:nth-last-child(1 of …)` | yes | 1.26 ms, 1007 elements |

The machine was busy, so take the elements as the measure and the times as their order.
