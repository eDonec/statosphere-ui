# Examples that wait

Each is finished and moves to `apps/www/src/examples` when what it waits for is there.

| Example | Waits for |
| --- | --- |
| `progress-demo` | `docs/upstream/context-value-from-state.md` |
| `progress-rtl` | `docs/upstream/context-value-from-state.md` and `docs/upstream/function-child.md` |
| `sidebar-group-action` | `docs/upstream/root-chosen-by-fixed-prop.md`: the `onClick` of its button |
| `form-state-complex` | `docs/upstream/root-chosen-by-fixed-prop.md`: a `Select` whose `value` is state of the page; then a preview of it under "Complex Forms" in `content/docs/forms/state.mdx` |
| `date-picker-dob`, `date-picker-input`, `date-picker-natural-language`, `date-picker-time` | `open` with `onOpenChange` of `Popover` (0.9.0) |
| `date-picker.mdx`, for `apps/www/content/docs/components` | The four above. Run `node docs-engine/samples.ts date-picker` in `apps/www` first. It needs its line in `meta.json` |
| `date-picker.test.ts`, for `apps/www/test` | The page above. In WebKit they need StatoSphere 0.8.2 or later |
| `button-render`: `render` and `nativeButton` of `Button`, `render` of `Input` | `docs/upstream/spread-object-hides-an-unset-prop.md` |

## Blocks

`blocks/` holds blocks and preview cards in the same state. A block moves to `apps/www/src/blocks`, and gets its line in `apps/www/src/blocks/index.ts` and its pictures from `apps/www/scripts/block-pictures.ts`. A card moves to the `cards` folder of its preview, and gets its line in the `index.tsx` there, at the place it has in shadcn's.

| Block or card | Waits for |
| --- | --- |
| `sidebar-06` | `DropdownMenuItem` with `render` |
| `sidebar-09` | `docs/upstream/root-chosen-by-fixed-prop.md` |
| `dashboard-01` | `docs/upstream/root-chosen-by-fixed-prop.md` and `docs/upstream/handler-on-a-root-of-many.md` for `Select`. Written in full, but never built: its `data-table.tsx`, `section-editor.tsx` and `sortable.client.ts` replace TanStack Table, dnd-kit and one drawer for each row. When it moves in, `_layout.tsx` of the site must give its page under `/view/` the toaster that the other blocks go without |

## Rows that the page changes

`changing-rows/` has the pages and tests of a `Select` and a `Combobox` whose rows come from state. It waits for `docs/upstream/function-of-the-root-in-a-row.md`. `cases.tsx` goes to `packages/ui/test/site/src/cases/changing-rows.tsx`, with its line in `index.ts` there, and `browser.test.ts` to `packages/ui/test/browser/changing-rows.test.ts`. `combobox-filtered.tsx` and its test go to the same two folders: they are the port of Base UI's tests of `filteredItems`, which is `filter={null}` and rows of the page here.

## Parts that hand on a handler or a value that changes

`slots/` has pages where a trigger with `render` also gets a handler, or where `disabled` of a `Tooltip` or a `Combobox` follows the page. It waits for `docs/upstream/rest-props-through-context.md` (0.9.1). `cases.tsx` goes to `packages/ui/test/site/src/cases/slots.tsx`, and `browser.test.ts` to `packages/ui/test/browser/slots.test.ts`.
