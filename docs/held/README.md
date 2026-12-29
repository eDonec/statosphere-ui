# Examples that wait

Each is finished and moves to `apps/www/src/examples` when what it waits for is there.

| Example | Waits for |
| --- | --- |
| `progress-demo` | `docs/upstream/context-value-from-state.md` |
| `progress-rtl` | `docs/upstream/context-value-from-state.md` and `docs/upstream/function-child.md` |
| `sidebar-group-action` | `docs/upstream/root-chosen-by-fixed-prop.md`: the `onClick` of its button |

## Rows that the page changes

`changing-rows/` has the pages and tests of a `Select` and a `Combobox` whose rows come from state. It waits for `docs/upstream/function-of-the-root-in-a-row.md`. `cases.tsx` goes to `packages/ui/test/site/src/cases/changing-rows.tsx`, with its line in `index.ts` there, and `browser.test.ts` to `packages/ui/test/browser/changing-rows.test.ts`. `combobox-filtered.tsx` and its test go to the same two folders: they are the port of Base UI's tests of `filteredItems`, which is `filter={null}` and rows of the page here.

## Parts that hand on a handler or a value that changes

`slots/` has pages where a trigger with `render` also gets a handler, or where `disabled` of a `Tooltip` or a `Combobox` follows the page. It waits for `docs/upstream/rest-props-through-context.md` (0.9.1). `cases.tsx` goes to `packages/ui/test/site/src/cases/slots.tsx`, and `browser.test.ts` to `packages/ui/test/browser/slots.test.ts`.
