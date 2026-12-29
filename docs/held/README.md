# Examples that wait

Each is finished and moves to `apps/www/src/examples` when what it waits for is there.

| Example | Waits for |
| --- | --- |
| `button-group-select` | `docs/upstream/root-chosen-by-fixed-prop.md`: a `Select` whose `value` is state of the page |
| `progress-demo` | `docs/upstream/context-value-from-state.md` |
| `progress-rtl` | `docs/upstream/context-value-from-state.md` and `docs/upstream/function-child.md` |
| `sidebar-group-action` | `Sonner`, and `docs/upstream/root-chosen-by-fixed-prop.md` for its `onClick` |
| `form-state-complex` | `docs/upstream/root-chosen-by-fixed-prop.md`: a `Select` whose `value` is state of the page; then a preview of it under "Complex Forms" in `content/docs/forms/state.mdx` |
| `calendar-example`, for `apps/www/src/previews`: With Presets and the date pickers | `docs/upstream/derived-of-derived-to-child.md`, still refused by 0.6.0 |

## Blocks

`blocks/` holds blocks and preview cards in the same state. A block moves to `apps/www/src/blocks`, and gets its line in `apps/www/src/blocks/index.ts` and its pictures from `apps/www/scripts/block-pictures.ts`. A card moves to the `cards` folder of its preview, and gets its line in the `index.tsx` there, at the place it has in shadcn's.

| Block or card | Waits for |
| --- | --- |
| `sidebar-06` | `DropdownMenuItem` with `render` |
| `sidebar-09` | `docs/upstream/root-chosen-by-fixed-prop.md` |
| `dashboard-01` | `docs/upstream/projection-through-components.md`, `docs/upstream/root-chosen-by-fixed-prop.md`, and `docs/upstream/handler-on-a-root-of-many.md` for `Select`. Written in full, but never built: its `data-table.tsx`, `section-editor.tsx` and `sortable.client.ts` replace TanStack Table, dnd-kit and one drawer for each row. The two number fields of a row save with a toast in shadcn's: add it when there is one |
