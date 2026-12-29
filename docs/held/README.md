# Examples that wait

Each is finished and moves to `apps/www/src/examples` when what it waits for is there.

| Example | Waits for |
| --- | --- |
| `button-group-select` | `docs/upstream/root-chosen-by-fixed-prop.md`: a `Select` whose `value` is state of the page |
| `progress-demo` | `docs/upstream/context-value-from-state.md` |
| `progress-rtl` | `docs/upstream/context-value-from-state.md` and `docs/upstream/function-child.md` |
| `form-state-complex` | `Select`; then a preview of it under "Form" in `content/docs/forms/state.mdx` |
| `sidebar-group-action` | `Sonner`, and `docs/upstream/root-chosen-by-fixed-prop.md` for its `onClick` |
| `form-state-array` | `docs/upstream/client-rows-composition.md`; then a preview of it under "Array Fields" |

## Blocks

`blocks/` holds blocks and preview cards in the same state. A block moves to `apps/www/src/blocks`, and gets its line in `apps/www/src/blocks/index.ts` and its pictures from `apps/www/scripts/block-pictures.ts`. A card moves to the `cards` folder of its preview, and gets its line in the `index.tsx` there, at the place it has in shadcn's.

| Block or card | Waits for |
| --- | --- |
| `sidebar-06` | `DropdownMenuItem` with `render` |
| `sidebar-09` | `docs/upstream/root-chosen-by-fixed-prop.md` |
| `sidebar-13` | `Dialog` with `defaultOpen` |
| `dashboard-01` | `Select` and the toast. Its `data-table.tsx` is not written yet: in shadcn's it stands on TanStack Table and dnd-kit, so it is to be written with state of its own (selection, columns, pages, order of the rows, a drawer for each row) |
| `preview/invite-team`, `report-bug`, `shipping-address`, `typography-specimen` | `Select` |
| `preview/assign-issue` | `Combobox`; still has the React fragment of the original |
| `preview-02/payout-threshold`, `preferences`, `transfer-funds` | `Select` |
| `preview-02/stock-performance` | `Combobox` |
