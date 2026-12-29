# Work that waits

Each part is finished and moves to its place when what it waits for is there.

## Rows that the page changes

`changing-rows/` has the pages and tests of a `Combobox` whose rows are objects from a `$derived` list. A row whose root is a `Slot` is refused there (SS1300) up to the build 421ee48fd; rows of text and rows from `$state` are in `packages/ui/test/site/src/cases/changing-rows.tsx`. `cases.tsx` and `browser.test.ts` join the files of that name. `combobox-filtered.tsx` and its test go to the same two folders: they are the port of Base UI's tests of `filteredItems`, which is `filter={null}` and rows of the page here.
