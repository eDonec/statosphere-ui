# Examples that wait

Each is finished and moves to `apps/www/src/examples` when what it waits for is there.

| Example | Waits for |
| --- | --- |
| `button-group-select` | `docs/upstream/root-chosen-by-fixed-prop.md`: a `Select` whose `value` is state of the page |
| `progress-demo` | `docs/upstream/context-value-from-state.md` |
| `progress-rtl` | `docs/upstream/context-value-from-state.md` and `docs/upstream/function-child.md` |
| `sidebar-group-action` | `docs/upstream/root-chosen-by-fixed-prop.md`: the `onClick` of its button |
| `form-state-complex` | `docs/upstream/root-chosen-by-fixed-prop.md`: a `Select` whose `value` is state of the page; then a preview of it under "Complex Forms" in `content/docs/forms/state.mdx` |
| `calendar-example`, for `apps/www/src/previews`: With Presets and the date pickers | `docs/upstream/handler-given-as-fixed-prop.md` (0.8.0) |
| `calendar-presets`, `date-picker-basic`, `date-picker-demo`, `date-picker-range`, `date-picker-rtl` | `docs/upstream/handler-given-as-fixed-prop.md` (0.8.0). Built and compared with `controlled` and `interactive` of `ui/calendar.tsx` set to `true` |
| `calendar-controlled/`: `cases.tsx` for `packages/ui/test/site/src/cases` and `browser.test.ts` for `packages/ui/test/browser`, both as `calendar-controlled` | The same |
| `date-picker-dob`, `date-picker-input`, `date-picker-natural-language`, `date-picker-time` | The same, and `open` with `onOpenChange` of `Popover` (0.9.0) |
| `date-picker.mdx`, for `apps/www/content/docs/components` | All its examples. The same check with `date-picker`, and a line in `meta.json` |
| `data-table.mdx`, for `apps/www/content/docs/components` | The two below. Run `node docs-engine/samples.ts data-table` in `apps/www` first. It needs its line in `meta.json`, and a row in `parity/exclusions.json` for the headings about column definitions |
| `data-table-demo`, `data-table-rtl` | `docs/upstream/projection-through-components.md` (0.8.0) |

## Blocks

`blocks/` holds blocks and preview cards in the same state. A block moves to `apps/www/src/blocks`, and gets its line in `apps/www/src/blocks/index.ts` and its pictures from `apps/www/scripts/block-pictures.ts`. A card moves to the `cards` folder of its preview, and gets its line in the `index.tsx` there, at the place it has in shadcn's.

| Block or card | Waits for |
| --- | --- |
| `sidebar-06` | `DropdownMenuItem` with `render` |
| `sidebar-09` | `docs/upstream/root-chosen-by-fixed-prop.md` |
| `dashboard-01` | `docs/upstream/projection-through-components.md`, `docs/upstream/root-chosen-by-fixed-prop.md`, and `docs/upstream/handler-on-a-root-of-many.md` for `Select`. Written in full, but never built: its `data-table.tsx`, `section-editor.tsx` and `sortable.client.ts` replace TanStack Table, dnd-kit and one drawer for each row. When it moves in, `_layout.tsx` of the site must give its page under `/view/` the toaster that the other blocks go without |

## The open state of seven popups

`open-state/` gives `open`, `defaultOpen`, `onOpenChange` and `onOpenChangeComplete` to AlertDialog, Dialog, Sheet, Drawer, Popover, HoverCard and Tooltip. It waits for `docs/upstream/root-without-element.md`: each root is a provider and writes no element, and each case passes state or a handler to it. It has not been compiled as a whole yet, nor have its tests run.

| File | Goes to |
| --- | --- |
| `opening.tsx` | `packages/ui/src/lib/opening.tsx` |
| `roots.patch` | `git apply docs/held/open-state/roots.patch`, at the root of the repository |
| `opening-cases.tsx` | `packages/ui/test/site/src/cases/opening.tsx` |
| `opening.test.ts` | `packages/ui/test/browser/opening.test.ts` |

Then `npm run test:browser -- opening`.
