# Browser support

What the components need from a browser today, and what a visitor gets without it. This records facts. It is not a promise: which versions we support is still to be decided.

Versions are from `@mdn/browser-compat-data` 8.1.14. What happens below them was tried on 29 December 2026 on the docs site, in the browsers of older Playwright releases (run 52538603680 on CI, and Chromium 139 and WebKit 26.0 by hand). Playwright's WebKit is a snapshot near the Safari of that number, not Safari itself, and can have newer code than the release: its 18.4 places popups by anchor, which Safari has from 26 on. Nothing here was checked on a real Safari.

## Today

| | Chrome, Edge | Firefox | Safari |
| --- | --- | --- | --- |
| Everything the components need is there from | 143 | 147 | 26.2 |
| Set by | `self-x-*`, `self-y-*` in `position-area` | anchor positioning | `commandfor`, `self-x-*` |
| Tailwind 4 states, which shadcn/ui uses too | 111 | 128 | 16.4 |

Tried as they are and in order, for the openings listed below: Chromium 143, 145 and 147, Firefox 148, WebKit 26.4. Not tried: Firefox 147, Safari 26.2.

## One place where Chromium differs

Chromium looks at the first five entries of `position-try-fallbacks` only. In a window of 48rem or wider, a Popover, Hover Card or Tooltip for above or below its trigger, with `align` start or end, that fits on no side stays on the side that was asked for, also when the other side has more room. Firefox, Safari and shadcn/ui take the side with more room.

## What the components rely on

| Feature | Chrome | Firefox | Safari | Used by | Without it |
| --- | --- | --- | --- | --- | --- |
| `commandfor`, `command` | 135 | 144 | 26.2 | Dialog, Alert Dialog, Sheet, Drawer: trigger and close | No fallback. The trigger does nothing |
| `toggle`, `beforetoggle` on a dialog | 132 | 133 | 26 | The same, and toasts over a dialog | The dialog works, but its trigger keeps `aria-expanded="false"`, and a new toast stays under it. For the closing alone, `close` stands in |
| `popover` and its `toggle` | 114 | 125 | 17 | All other popups, toasts, drawers and dialogs that are not modal | No fallback. Not tried |
| Anchor positioning: `anchor-name`, `position-area`, `position-try-fallbacks`, `anchor-size()` | 129 | 147 | 26 | Popover, Tooltip, Hover Card, Select, Combobox, Dropdown Menu, Context Menu, Menubar, Navigation Menu | No fallback. The popup opens and works, in the wrong place |
| `self-x-*`, `self-y-*` in `position-area` | 143 | 147 | 26.2 | The same, when aligned to the start or end, or placed at the inline side | No fallback. The popup opens in the top left corner of the window |
| `Map.groupBy` | 117 | 119 | 17.4 | Command, Combobox | No fallback. Not tried |
| `Element.checkVisibility` | 105 | 106 | 17.4 | Menus, dialogs, sidebar | No fallback. Not tried |
| `:has()` | 105 | 121 | 15.4 | Styles of most components | No fallback. Not tried |
| `field-sizing` | 123 | 152 | 26.2 | Textarea | It keeps its height and scrolls |
| `::details-content` | 131 | 143 | 18.4 | Accordion | It opens without the movement |
| `overlay` in a transition | 117 | none | none | Leaving of popups | Fallback in `ui.css` with `visibility` |
| Scroll-driven animation | 115 | 159 | 26 | Fading edges, the gutter behind a modal popup | Fallback in `tailwind.css` and `ui.css` |

The effects given for `field-sizing` and `::details-content` follow from how they are used and were not looked at in an old browser.

Not used by the components: `popover="hint"`, `closedby`, `interestfor`, `interactivity`, `moveBefore`, `CloseWatcher`, `scroll-state()`.

## What a visitor sees below that

| Tried | Dialog, Alert Dialog, Sheet, Drawer | Popover, Tooltip, Hover Card | Menus, Combobox, Navigation Menu |
| --- | --- | --- | --- |
| Chromium 127 | A click does nothing | Opens far below the window, out of sight | The same |
| Chromium 131 | A click does nothing | In order | Opens in the top left corner |
| Chromium 136, 139 | In order | In order | Opens in the top left corner |
| Firefox 127, 132, 137, 140 | A click does nothing | Opens over its trigger, shifted | The same; Context Menu in order |
| Firefox 144, 146 | In order | Opens over its trigger, shifted | The same; Context Menu in order |
| WebKit 17.4, 18.2 | A click does nothing | Opens over its trigger, shifted | The same; Context Menu in order |
| WebKit 18.4, 26.0 | A click does nothing | In order | See below |

- Escape closed every menu that opened. In WebKit 17.4, 18.2 and in one of the snapshots called 26.0 it left the Popover open.
- WebKit 18.4 and the snapshot of 26.0 in Playwright 1.54 do not finish loading the pages of Dropdown Menu and Menubar: the whole page freezes. It takes three things together: `anchor-size()`, `position-try` and a running animation. Without any one of them 0 of 12 loads froze, otherwise about half. It is a fault of that WebKit and happens with script switched off too. The later snapshots of 26.0, in Playwright 1.57 and 1.58, load both and place them right. Combobox and Navigation Menu are right there too; in 18.4 and the earlier snapshot of 26.0 they open over or beside their trigger. The Context Menu was right in all of them. Safari 18 has no anchor positioning, so it should not freeze. Whether the released 26.0 and 26.1 do is not known.
- Select opens over its trigger by design. It was in place everywhere, but in Firefox up to 146 and WebKit up to 18.2 its list was narrower than the trigger.
- Accordion, Collapsible and Tabs worked everywhere. Command, Calendar, Carousel and Slider loaded without an error everywhere; they were not operated. Toasts appeared in every engine up to WebKit 18.2 within 0.6 seconds. In WebKit 18.4 to 26.4 none had appeared by then; by hand in 26.0 they came between 0.4 and 1 second.

## What it would take to reach further

| Step | Cost for a page, minified | Chrome | Firefox | Safari |
| --- | --- | --- | --- | --- |
| Today | | 143 | 147 | 26.2 |
| 1. Write `self-inline-*` and `self-block-*` for `self-x-*` and `self-y-*` | No script | 135 | 147 | 26.2 |
| 2. And a stand-in for `commandfor` | 451 B, 314 B with gzip | 132 | 147 | 26.0 |
| 3. And one for `toggle` on a dialog | 959 B together, 538 B with gzip | 129 | 147 | 26.0 |
| 4. And a stand-in for anchor positioning | About 123 kB for `@oddbird/css-anchor-positioning` 0.11.0 | Not tried | Not tried | Not tried |

- Step 1 was tried by rewriting the style sheet in Chromium 139: Dropdown Menu, Menubar, Combobox and Navigation Menu then stand in place, the Context Menu does not yet.
- Steps 2 and 3 were tried with a script of our own on all the browsers above. All four dialogs open and the trigger states it. In WebKit 17.4 to 18.4 and one snapshot of 26.0, Escape then did not close the Dialog and the Sheet of the examples; why is not known.
- Both stand-ins can be one small script that the author of a site adds, so that sites which do not need it pay nothing.
- Firefox stays at 147 in steps 1 to 3, because only step 4 replaces anchor positioning.
