import { Badge } from "@statosphere/ui/badge";
import { Button } from "@statosphere/ui/button";
import { Checkbox } from "@statosphere/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ChevronsUpDown, EyeOff, MoreHorizontal, Settings2, X } from "@statosphere/ui/icons/lucide";
import { Input } from "@statosphere/ui/input";
import { allToggled, compare, facetsOf, includes, isOneOf, pagesOf, toggled } from "@statosphere/ui/lib/data-table";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@statosphere/ui/table";
import { type Task, tasks } from "./data";
import { Facet } from "./facet";
import { labels, Mark, priorities, statuses } from "./marks";

type Column = "title" | "status" | "priority";
const columns: readonly Column[] = ["title", "status", "priority"];
const nameOf = (options: readonly { value: string; label: string }[], value: string) => options.find((option) => option.value === value)?.label ?? value;

const RowMenu = ({ label }: { label: Task["label"] }) => (
  <DropdownMenu>
    <DropdownMenuTrigger render={<Button variant="ghost" size="icon" class="size-8 data-popup-open:bg-muted" />}>
      <MoreHorizontal />
      <span class="sr-only">Open menu</span>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="w-[160px]">
      <DropdownMenuItem>Edit</DropdownMenuItem>
      <DropdownMenuItem>Make a copy</DropdownMenuItem>
      <DropdownMenuItem>Favorite</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>Labels</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuRadioGroup defaultValue={label}>
            {Object.entries(labels).map(([value, name]) => (
              <DropdownMenuRadioItem value={value}>{name}</DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive">
        Delete
        <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

const Heading = ({ title, sorted, onSort, onHide }: { title: string; sorted: "asc" | "desc" | ""; onSort: (way: "asc" | "desc") => void; onHide: () => void }) => (
  <div class="flex items-center gap-2">
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="sm" class="-ms-3 h-8 data-popup-open:bg-accent" />}>
        <span>{title}</span>
        {sorted === "desc" ? <ArrowDown /> : null}
        {sorted === "asc" ? <ArrowUp /> : null}
        {sorted === "" ? <ChevronsUpDown /> : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem onClick={() => onSort("asc")}>
          <ArrowUp />
          Asc
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onSort("desc")}>
          <ArrowDown />
          Desc
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onHide}>
          <EyeOff />
          Hide
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
);

export function Tasks() {
  let all = $state<Task[]>([...tasks]);
  let wanted = $state("");
  let status = $state<string[]>([]);
  let priority = $state<string[]>([]);
  let by = $state<Column | "">("");
  let way = $state<"asc" | "desc">("asc");
  let hidden = $state<string[]>([]);
  let selected = $state<string[]>([]);
  let page = $state(0);
  let size = $state(25);

  const named = $derived(all.filter((task) => includes(task.title, wanted)));
  const found = $derived(named.filter((task) => isOneOf(task.status, status) && isOneOf(task.priority, priority)));
  const sorted = $derived(by ? found.toSorted((a, b) => (way === "asc" ? 1 : -1) * compare(by ? a[by] : "", by ? b[by] : "")) : found);
  const pages = $derived(pagesOf(found.length, size));
  const rows = $derived(sorted.slice(page * size, (page + 1) * size));
  const ids = $derived(rows.map((task) => task.id));
  const chosenHere = $derived(ids.filter((id) => selected.includes(id)).length);
  const chosenFound = $derived(found.filter((task) => selected.includes(task.id)).length);
  const byStatus = $derived(facetsOf(named.filter((task) => isOneOf(task.priority, priority)).map((task) => task.status)));
  const byPriority = $derived(facetsOf(named.filter((task) => isOneOf(task.status, status)).map((task) => task.priority)));

  return (
    <div class="flex flex-col gap-4">
      <div class="flex items-center justify-between">
        <div class="flex flex-1 items-center gap-2">
          <Input placeholder="Filter tasks..." aria-label="Filter tasks" value={wanted} onInput={(event) => ((wanted = event.currentTarget.value), (page = 0))} class="h-8 w-[150px] lg:w-[250px]" />
          <Facet title="Status" options={statuses} chosen={status} counts={byStatus} onToggle={(value) => ((status = toggled(status, value)), (page = 0))} onClear={() => ((status = []), (page = 0))} />
          <Facet title="Priority" options={priorities} chosen={priority} counts={byPriority} onToggle={(value) => ((priority = toggled(priority, value)), (page = 0))} onClear={() => ((priority = []), (page = 0))} />
          {wanted || status.length || priority.length ? (
            <Button variant="ghost" size="sm" onClick={() => ((wanted = ""), (status = []), (priority = []), (page = 0))}>
              Reset
              <X />
            </Button>
          ) : null}
        </div>
        <div class="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="sm" class="ms-auto hidden h-8 lg:flex" />}>
              <Settings2 />
              View
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" class="w-[150px]">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {columns.map((column) => (
                  <DropdownMenuCheckboxItem class="capitalize" checked={!hidden.includes(column)} onCheckedChange={(on) => (hidden = toggled(hidden, column, !on))}>
                    {column}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm">Add Task</Button>
        </div>
      </div>
      <div class="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Checkbox
                  class="translate-y-[2px]"
                  aria-label="Select all"
                  checked={ids.length > 0 && chosenHere === ids.length}
                  indeterminate={chosenHere > 0 && chosenHere < ids.length}
                  onCheckedChange={(on) => (selected = allToggled(selected, ids, on))}
                />
              </TableHead>
              <TableHead>Task</TableHead>
              {columns.map((column) => (
                <TableHead hidden={hidden.includes(column)}>
                  <Heading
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
                  <Checkbox class="translate-y-[2px]" aria-label="Select row" checked={selected.includes(task.id)} onCheckedChange={(on) => (selected = toggled(selected, task.id, on))} />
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
                  <RowMenu label={task.label} />
                </TableCell>
              </TableRow>
            ))}
            <TableRow hidden={rows.length > 0}>
              <TableCell colspan={6} class="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
      <div class="flex items-center justify-between px-2">
        <div class="flex-1 text-sm text-muted-foreground">
          {`${chosenFound} of ${found.length} row(s) selected.`}
        </div>
        <div class="flex items-center space-x-6 lg:space-x-8">
          <div class="flex items-center space-x-2" onChange={(event) => event instanceof CustomEvent && ((size = Number(event.detail)), (page = 0))}>
            <p class="text-sm font-medium">Rows per page</p>
            <Select defaultValue="25">
              <SelectTrigger class="h-8 w-[70px]" aria-label="Rows per page">
                <SelectValue />
              </SelectTrigger>
              <SelectContent side="top">
                <SelectGroup>
                  {[10, 20, 25, 30, 40, 50].map((count) => (
                    <SelectItem value={`${count}`}>{count}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <div class="flex w-[100px] items-center justify-center text-sm font-medium">
            Page {page + 1} of {pages}
          </div>
          <div class="flex items-center space-x-2">
            <Button variant="outline" size="icon" class="hidden size-8 lg:flex" disabled={page === 0} onClick={() => (page = 0)}>
              <span class="sr-only">Go to first page</span>
              <ChevronsLeft />
            </Button>
            <Button variant="outline" size="icon" class="size-8" disabled={page === 0} onClick={() => (page -= 1)}>
              <span class="sr-only">Go to previous page</span>
              <ChevronLeft />
            </Button>
            <Button variant="outline" size="icon" class="size-8" disabled={page + 1 >= pages} onClick={() => (page += 1)}>
              <span class="sr-only">Go to next page</span>
              <ChevronRight />
            </Button>
            <Button variant="outline" size="icon" class="hidden size-8 lg:flex" disabled={page + 1 >= pages} onClick={() => (page = pages - 1)}>
              <span class="sr-only">Go to last page</span>
              <ChevronsRight />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
