# Browser support

What the components need from a browser today, and what a visitor gets without it. This records facts. It is not a promise: which versions we support is still to be decided.

Versions are from `@mdn/browser-compat-data` 8.1.14. What happens below them was tried on 29 December 2026 on the docs site, in the browsers of older Playwright releases (CI runs 52538603680 and 52552053018). Playwright's WebKit is a snapshot near the Safari of that number and can have newer code than the release: its 18.4 places popups by anchor, which Safari has from 26 on. **Nothing here was checked on a real Safari.**

## Today

| | Chrome, Edge | Firefox | Safari |
| --- | --- | --- | --- |
| Everything the components need is there from | 135 | 147 | 26.2 |
| Set by | `commandfor` | anchor positioning | `commandfor` |
| With the file for older browsers, see below | 129 | 147 | 26.0 |
| Tailwind 4 states, which shadcn/ui uses too | 111 | 128 | 16.4 |

Tried and in order for the openings below: Chromium 136, 139, 143, 145 and 147, Firefox 148, WebKit 26.4, and with the file also Chromium 131. Not tried: Chrome 129 and 135, Firefox 147, Safari 26.2.

## What a visitor sees below that

| Tried | Dialog, Alert Dialog, Sheet, Drawer | The same with the file | Popover, Tooltip, Hover Card, Combobox, menus |
| --- | --- | --- | --- |
| Chromium 131 | A click does nothing | Work | In order |
| Chromium 127 | A click does nothing | Work | Open far below the window, out of sight |
| Firefox 144, 146 | Work | Work | Open over their trigger, shifted, and work |
| Firefox 127, 132, 137, 140 | A click does nothing | Work | The same |
| WebKit 18.4, 26.0 | A click does nothing | Work | In order |
| WebKit 17.4, 18.2 | A click does nothing | Work | Open over their trigger, shifted, and work |

- Safari 18 has no anchor positioning, so expect there what WebKit 18.2 shows.
- The Context Menu opens at the pointer in all of them but Chromium 127. The list of a Combobox can be narrower than its field where popups are shifted.
- Escape did not close a Dialog, Sheet or Popover in Playwright's Linux builds of WebKit 17.4 to 18.4 and its first 26.0. In the Windows build of that 26.0 it closed Dialog, Sheet and Alert Dialog. We take it for a fault of those builds.
- With movement on, the page froze in Chromium 127 when a Dropdown Menu, a Context Menu or a Tooltip closed (6 of 6), and in Firefox 127 the page of Dropdown Menu did not load (6 of 6) and that of Menubar in 2 of 6. The cause was not looked for. Chromium 131 and Firefox 132 did not freeze.
- Accordion, Collapsible, Tabs and Select worked everywhere. Command, Calendar, Carousel and Slider loaded without an error everywhere; they were not operated.

## The file for older browsers

`@statosphere/ui/behaviours/older-browsers` stands in for `commandfor` and for the `toggle` of a dialog. It is optional: nothing loads it unless a site does. Put it on one element of the layout that every page has:

```tsx
import olderBrowsers from "@statosphere/ui/behaviours/older-browsers";

<main use={olderBrowsers}>{children}</main>
```

It weighs 1.5 kB, 0.7 kB with gzip, also for visitors whose browser needs none of it; there it does nothing.

| | Without it | With it |
| --- | --- | --- |
| No `commandfor`: Chrome before 135, Firefox before 144, Safari before 26.2 | Triggers and close buttons of Dialog, Alert Dialog, Sheet and Drawer do nothing | They work |
| No `toggle` on a dialog: Chrome before 132, Firefox before 133, Safari before 26 | `aria-expanded` stays `false`, toasts stay under an open dialog | Both are right |
| No anchor positioning: Chrome before 129, Firefox before 147, Safari before 26 | Popups stand in the wrong place | The same |

A click counts only if it reaches the window: a handler that stops it keeps the stand-in from opening the dialog.

## The rule for WebKit before 26.2

Playwright's WebKit 18.4 and its first 26.0 froze on pages with a Dropdown Menu or a Menubar. It took three things together: `anchor-size()`, `position-try` and a running animation or transition. Without any one of them 0 of 12 loads froze, otherwise about half. It happened with script switched off too. Later snapshots of 26.0 did not freeze. Whether the released Safari 26.0 and 26.1 do is not known.

`platform.css` therefore shows popups without movement where a browser places by anchor but knows neither `flip-x` nor `overlay`. That is WebKit before 26.2. With the rule no page froze there: 9 pages, each loaded 6 times and opened 3 times, in every WebKit above. No current browser matches it, which `closing.test.ts` holds. Remove the rule once Safari 26.1 is below what we support.

A Popover crashed that first 26.0 in 5 of 10 runs on one Windows machine. It did not happen on CI, and the cause is unknown.

## Where Chromium differs

Chromium looks at the first five entries of `position-try-fallbacks` only, too few for all places of a Popover or Hover Card with `align` start or end. A small script, `behaviours/quarter.client.ts`, notes in which quarter of the window the trigger stands, and `ui.css` gives each quarter its own five.

Of 121 layouts at random, 12 still differ from Firefox. In most of them the popup is too large for every side of its trigger, and the two browsers cut off another part of it.

## What the components rely on

| Feature | Chrome | Firefox | Safari | Used by | Without it |
| --- | --- | --- | --- | --- | --- |
| `commandfor`, `command` | 135 | 144 | 26.2 | Dialog, Alert Dialog, Sheet, Drawer | The file above |
| `toggle`, `beforetoggle` on a dialog | 132 | 133 | 26 | The same, and toasts over a dialog | The file above |
| Anchor positioning: `anchor-name`, `position-area`, `position-try-fallbacks`, `anchor-size()` | 129 | 147 | 26 | All popups at a trigger | No fallback |
| `popover` and its `toggle` | 114 | 125 | 17 | All popups, toasts, dialogs that are not modal | No fallback. Not tried |
| `Map.groupBy` | 117 | 119 | 17.4 | Command, Combobox | No fallback. Not tried |
| `Element.checkVisibility` | 105 | 106 | 17.4 | Menus, dialogs, sidebar | No fallback. Not tried |
| `:has()` | 105 | 121 | 15.4 | Styles of most components | No fallback. Not tried |
| `field-sizing` | 123 | 152 | 26.2 | Textarea | It keeps its height and scrolls |
| `::details-content` | 131 | 143 | 18.4 | Accordion | It opens without the movement |
| `overlay` in a transition | 117 | none | none | Leaving of popups | Fallback in `platform.css` with `visibility` |
| Scroll-driven animation | 115 | 159 | 26 | Fading edges, the gutter behind a modal popup | Fallback in `tailwind.css` and `platform.css` |

The effects given for `field-sizing` and `::details-content` follow from how they are used and were not looked at in an old browser.

`position-area` is written with `left`, `right`, `top`, `bottom` and their `span-` forms, swapped under `:dir(rtl)`. The words `self-x-*` and `self-y-*` would be shorter, but they exist only from Chrome 143 and Safari 26.2; with them every menu stood in the top left corner of the window in Chromium 131 to 139.

Not used by the components: `popover="hint"`, `closedby`, `interestfor`, `interactivity`, `moveBefore`, `CloseWatcher`, `scroll-state()`.

## Reaching further

Older Firefox and Safari need a stand-in for anchor positioning. `@oddbird/css-anchor-positioning` 0.11.0 weighs about 123 kB minified. It was not tried and is not planned.
