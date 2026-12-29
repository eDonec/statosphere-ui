import { Badge } from "@statosphere/ui/badge";
import { Checkbox } from "@statosphere/ui/checkbox";
import { allToggled, compare, facetsOf, includes, isOneOf, pagesOf, toggled } from "@statosphere/ui/lib/data-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@statosphere/ui/table";
import { type Task, tasks } from "./data";
import { DataTableColumnHeader } from "./data-table-column-header";
import { DataTablePagination } from "./data-table-pagination";
import { DataTableRowActions } from "./data-table-row-actions";
import { DataTableToolbar, type Filters, unfiltered } from "./data-table-toolbar";
import { labels, Mark, priorities, statuses } from "./marks";

type Column = "title" | "status" | "priority";
const columns: readonly Column[] = ["title", "status", "priority"];
const nameOf = (options: readonly { value: string; label: string }[], value: string) => options.find((option) => option.value === value)?.label ?? value;

export function Tasks() {
  let all = $state<Task[]>([...tasks]);
  let filters = $state<Filters>(unfiltered);
  let by = $state<Column | "">("");
  let way = $state<"asc" | "desc">("asc");
  let hidden = $state<string[]>([]);
  let selected = $state<string[]>([]);
  let page = $state(0);
  let size = $state(25);

  const named = $derived(all.filter((task) => includes(task.title, filters.title)));
  const found = $derived(named.filter((task) => isOneOf(task.status, filters.status) && isOneOf(task.priority, filters.priority)));
  const sorted = $derived(by ? found.toSorted((a, b) => (way === "asc" ? 1 : -1) * compare(by ? a[by] : "", by ? b[by] : "")) : found);
  const pages = $derived(pagesOf(found.length, size));
  const rows = $derived(sorted.slice(page * size, (page + 1) * size));
  const ids = $derived(rows.map((task) => task.id));
  const chosenHere = $derived(ids.filter((id) => selected.includes(id)).length);
  const chosenFound = $derived(found.filter((task) => selected.includes(task.id)).length);
  const byStatus = $derived(facetsOf(named.filter((task) => isOneOf(task.priority, filters.priority)).map((task) => task.status)));
  const byPriority = $derived(facetsOf(named.filter((task) => isOneOf(task.status, filters.status)).map((task) => task.priority)));

  return (
    <div class="flex flex-col gap-4">
      <DataTableToolbar
        filters={filters}
        byStatus={byStatus}
        byPriority={byPriority}
        columns={columns}
        hidden={hidden}
        onFilter={(to) => ((filters = to), (page = 0))}
        onHidden={(to) => (hidden = to)}
      />
      <div class="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Checkbox
                  aria-label="Select all"
                  checked={ids.length > 0 && chosenHere === ids.length}
                  indeterminate={chosenHere > 0 && chosenHere < ids.length}
                  onCheckedChange={(on) => (selected = allToggled(selected, ids, on))}
                />
              </TableHead>
              <TableHead>Task</TableHead>
              {columns.map((column) => (
                <TableHead hidden={hidden.includes(column)}>
                  <DataTableColumnHeader
                    title={column === "title" ? "Title" : column === "status" ? "Status" : "Priority"}
                    sorted={by === column ? way : ""}
                    onSort={(next) => ((by = column), (way = next))}
                    onHide={() => (hidden = toggled(hidden, column, true))}
                  />
                </TableHead>
              ))}
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((task) => (
              <TableRow key={task.id} data-state={selected.includes(task.id) ? "selected" : undefined}>
                <TableCell>
                  <Checkbox aria-label="Select row" checked={selected.includes(task.id)} onCheckedChange={(on) => (selected = toggled(selected, task.id, on))} />
                </TableCell>
                <TableCell>
                  <div class="w-[80px]">{task.id}</div>
                </TableCell>
                <TableCell hidden={hidden.includes("title")}>
                  <div class="flex gap-2">
                    <Badge variant="outline">{labels[task.label]}</Badge>
                    <span class="max-w-[500px] truncate font-medium">{task.title}</span>
                  </div>
                </TableCell>
                <TableCell hidden={hidden.includes("status")}>
                  <div class="flex w-[100px] items-center gap-2">
                    <Mark value={task.status} />
                    <span>{nameOf(statuses, task.status)}</span>
                  </div>
                </TableCell>
                <TableCell hidden={hidden.includes("priority")}>
                  <div class="flex items-center gap-2">
                    <Mark value={task.priority} />
                    <span>{nameOf(priorities, task.priority)}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <DataTableRowActions label={task.label} />
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colspan={6} class="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination
        selected={chosenFound}
        count={found.length}
        page={page}
        pages={pages}
        onPage={(to) => (page = to)}
        onSize={(to) => ((size = to), (page = 0))}
      />
    </div>
  );
}
