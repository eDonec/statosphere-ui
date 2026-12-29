# Examples that wait

Each is finished and moves to `apps/www/src/examples` when what it waits for is there.

No example waits at this time.

## Rows that the page changes

`changing-rows/` has the pages and tests of a `Select` and a `Combobox` whose rows come from state. It waits for `docs/upstream/function-of-the-root-in-a-row.md`. `cases.tsx` goes to `packages/ui/test/site/src/cases/changing-rows.tsx`, with its line in `index.ts` there, and `browser.test.ts` to `packages/ui/test/browser/changing-rows.test.ts`. `combobox-filtered.tsx` and its test go to the same two folders: they are the port of Base UI's tests of `filteredItems`, which is `filter={null}` and rows of the page here.
