# Chromium works out style and layout more often while an anchored popup or a modal dialog closes

Open: a property of Chromium, not of StatoSphere. Seen in Chromium 161, in traces with the processor slowed 4 times. Severity: low. Not answered.

## Menus and other anchored popups

Each layout with an open anchored popup comes twice: style and layout of what changed, then style of two elements and layout again. The second round is the browser trying the places of `position-try-fallbacks`. In the frames of a closing menu no script asks for a pass, and each still has two to four.

What our code asks for:

- Closing a context menu: one pass (doubled), in `focus()` as the focus goes back. It is needed: the menu goes away with the focus in it.
- From one menu of a menubar to the next: one for the focus on the trigger, one for the layers that take the press on the page (`shield.ts`), one inside `showPopover()`, and one in `toggle` for the side on which the menu stands (`place.ts`).

Without `position-try` and `position-area` the later close of a context menu took 32 ms in the middle, with them 41 (6 pages each, on a busy machine). To save that, a closing popup would have to keep its place by numbers that a script reads and writes. That is a change of how every popup closes in three engines, so it is not made on the side.

## Dialog and Sheet

`showModal()` makes the rest of the page inert, and `close()` takes that back. Both times Chromium works out the style of every element: 559 on a page of about 900 elements, 10 to 16 ms in the click, where shadcn/ui has 5 elements and 2 to 3 ms. A page of 300 paragraphs without any library shows it too: `close()` after `showModal()` styles 303 elements, after `show()` one.

The inert page, the focus that stays inside and Escape come from `showModal()`, so it stays.
