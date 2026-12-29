import { Badge } from "@statosphere/ui/badge";
import { Button } from "@statosphere/ui/button";
import { Checkbox } from "@statosphere/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu";
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconCircleCheckFilled,
  IconDotsVertical,
  IconGripVertical,
  IconLayoutColumns,
  IconLoader,
  IconPlus,
} from "@statosphere/ui/icons/tabler";
import { Input } from "@statosphere/ui/input";
import { Label } from "@statosphere/ui/label";
import { allToggled, pagesOf, toggled } from "@statosphere/ui/lib/data-table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@statosphere/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@statosphere/ui/tabs";
import reorder from "../../behaviours/reorder.client";
import { type Section, sections } from "./data";
import { SectionViewer } from "./viewer";

const views = [
  { value: "outline", label: "Outline" },
  { value: "past-performance", label: "Past Performance", count: 3 },
  { value: "key-personnel", label: "Key Personnel", count: 2 },
  { value: "focus-documents", label: "Focus Documents" },
];

const sizes = ["10", "20", "30", "40", "50"].map((value) => ({ value, label: value }));
const reviewers = ["Eddie Lake", "Jamik Tashpulatov"].map((value) => ({ value, label: value }));

const Amount = ({ id, label, value }: { id: string; label: string; value: string }) => (
  <form onSubmit={(event) => event.preventDefault()}>
    <Label for={id} class="sr-only">
      {label}
    </Label>
    <Input
      id={id}
      value={value}
      class="h-8 w-16 border-transparent bg-transparent text-end shadow-none hover:bg-input/30 focus-visible:border focus-visible:bg-background dark:bg-transparent dark:hover:bg-input/30 dark:focus-visible:bg-input/30"
    />
  </form>
);

const RowMenu = () => (
  <DropdownMenu>
    <DropdownMenuTrigger render={<Button variant="ghost" size="icon" class="flex size-8 text-muted-foreground aria-expanded:bg-muted" />}>
      <IconDotsVertical />
      <span class="sr-only">Open menu</span>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="w-32">
      <DropdownMenuItem>Edit</DropdownMenuItem>
      <DropdownMenuItem>Make a copy</DropdownMenuItem>
      <DropdownMenuItem>Favorite</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

const Reviewer = () => (
  <Select items={reviewers}>
    <SelectTrigger size="sm" aria-label="Reviewer" class="w-38 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate">
      <SelectValue placeholder="Assign reviewer" />
    </SelectTrigger>
    <SelectContent align="end">
      {reviewers.map(({ value, label }) => (
        <SelectItem value={value}>{label}</SelectItem>
      ))}
    </SelectContent>
  </Select>
);

function Sections() {
  let all = $state<Section[]>([...sections]);
  let selected = $state<string[]>([]);
  let page = $state(0);
  let size = $state(10);

  const pages = $derived(pagesOf(all.length, size));
  const rows = $derived(all.slice(page * size, (page + 1) * size));
  const ids = $derived(rows.map(({ id }) => `${id}`));
  const chosen = $derived(ids.filter((id) => selected.includes(id)).length);

  return (
    <div class="contents">
      <div
        class="overflow-hidden rounded-lg border"
        use={reorder}
        onReorder={(event) => {
          const moved = [...all];
          const start = page * size;
          moved.splice(start + event.detail.to, 0, ...moved.splice(start + event.detail.from, 1));
          all = moved;
        }}
      >
        <Table>
          <TableHeader class="sticky top-0 z-10 bg-muted">
            <TableRow>
              <TableHead />
              <TableHead>
                <div class="flex items-center justify-center">
                  <Checkbox
                    aria-label="Select all"
                    checked={ids.length > 0 && chosen === ids.length}
                    indeterminate={chosen > 0 && chosen < ids.length}
                    onCheckedChange={(on) => (selected = allToggled(selected, ids, on))}
                  />
                </div>
              </TableHead>
              <TableHead>Header</TableHead>
              <TableHead data-column="type">Section Type</TableHead>
              <TableHead data-column="status">Status</TableHead>
              <TableHead data-column="target">
                <div class="w-full text-end">Target</div>
              </TableHead>
              <TableHead data-column="limit">
                <div class="w-full text-end">Limit</div>
              </TableHead>
              <TableHead data-column="reviewer">Reviewer</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody class="**:data-[slot=table-cell]:first:w-8">
            {rows.map((item) => (
              <TableRow key={item.id} data-state={selected.includes(`${item.id}`) ? "selected" : undefined} class="relative z-0 data-dragging:z-10 data-dragging:opacity-80">
                <TableCell>
                  <Button data-drag variant="ghost" size="icon" class="size-7 touch-none text-muted-foreground hover:bg-transparent">
                    <IconGripVertical class="size-3 text-muted-foreground" />
                    <span class="sr-only">Drag to reorder</span>
                  </Button>
                </TableCell>
                <TableCell>
                  <div class="flex items-center justify-center">
                    <Checkbox aria-label="Select row" checked={selected.includes(`${item.id}`)} onCheckedChange={(on) => (selected = toggled(selected, `${item.id}`, on))} />
                  </div>
                </TableCell>
                <TableCell>
                  <SectionViewer item={item} />
                </TableCell>
                <TableCell data-column="type">
                  <div class="w-32">
                    <Badge variant="outline" class="px-1.5 text-muted-foreground">
                      {item.type}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell data-column="status">
                  <Badge variant="outline" class="px-1.5 text-muted-foreground">
                    {item.status === "Done" ? <IconCircleCheckFilled class="fill-green-500 dark:fill-green-400" /> : <IconLoader />}
                    {item.status}
                  </Badge>
                </TableCell>
                <TableCell data-column="target">
                  <Amount id={`${item.id}-target`} label="Target" value={item.target} />
                </TableCell>
                <TableCell data-column="limit">
                  <Amount id={`${item.id}-limit`} label="Limit" value={item.limit} />
                </TableCell>
                <TableCell data-column="reviewer">{item.reviewer === "Assign reviewer" ? <div class="contents"><Reviewer /></div> : <span>{item.reviewer}</span>}</TableCell>
                <TableCell>
                  <RowMenu />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div class="flex items-center justify-between px-4">
        <div class="hidden flex-1 text-sm text-muted-foreground lg:flex">
          {`${selected.length} of ${all.length} row(s) selected.`}
        </div>
        <div class="flex w-full items-center gap-8 lg:w-fit">
          <div class="hidden items-center gap-2 lg:flex" onChange={(event) => event instanceof CustomEvent && ((size = Number(event.detail)), (page = 0))}>
            <Label for="rows-per-page" class="text-sm font-medium">
              Rows per page
            </Label>
            <Select items={sizes} defaultValue="10">
              <SelectTrigger id="rows-per-page" size="sm" class="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent side="top">
                {sizes.map(({ value, label }) => (
                  <SelectItem value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div class="flex w-fit items-center justify-center text-sm font-medium">
            Page {page + 1} of {pages}
          </div>
          <div class="ms-auto flex items-center gap-2 lg:ms-0">
            <Button variant="outline" class="hidden h-8 w-8 p-0 lg:flex" disabled={page === 0} onClick={() => (page = 0)}>
              <span class="sr-only">Go to first page</span>
              <IconChevronsLeft />
            </Button>
            <Button variant="outline" size="icon" class="size-8" disabled={page === 0} onClick={() => (page -= 1)}>
              <span class="sr-only">Go to previous page</span>
              <IconChevronLeft />
            </Button>
            <Button variant="outline" size="icon" class="size-8" disabled={page + 1 >= pages} onClick={() => (page += 1)}>
              <span class="sr-only">Go to next page</span>
              <IconChevronRight />
            </Button>
            <Button variant="outline" size="icon" class="hidden size-8 lg:flex" disabled={page + 1 >= pages} onClick={() => (page = pages - 1)}>
              <span class="sr-only">Go to last page</span>
              <IconChevronsRight />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SectionsTable() {
  let type = $state(true);
  let status = $state(true);
  let target = $state(true);
  let limit = $state(true);
  let reviewer = $state(true);
  return (
    <div
      class="contents not-data-type:[&_[data-column=type]]:hidden not-data-status:[&_[data-column=status]]:hidden not-data-target:[&_[data-column=target]]:hidden not-data-limit:[&_[data-column=limit]]:hidden not-data-reviewer:[&_[data-column=reviewer]]:hidden"
      data-type={type || undefined}
      data-status={status || undefined}
      data-target={target || undefined}
      data-limit={limit || undefined}
      data-reviewer={reviewer || undefined}
    >
      <Tabs defaultValue="outline" class="w-full flex-col justify-start gap-6">
        <div class="flex items-center justify-between px-4 lg:px-6">
          <Select items={views} defaultValue="outline">
            <SelectTrigger size="sm" aria-label="View" class="flex w-fit @4xl/main:hidden">
              <SelectValue placeholder="Select a view" />
            </SelectTrigger>
            <SelectContent>
              {views.map(({ value, label }) => (
                <SelectItem value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <TabsList class="hidden **:data-[slot=badge]:size-5 **:data-[slot=badge]:rounded-full **:data-[slot=badge]:bg-muted-foreground/30 **:data-[slot=badge]:px-1 @4xl/main:flex">
            {views.map(({ value, label, count }) => (
              <TabsTrigger value={value}>
                {label} {count ? <Badge variant="secondary">{count}</Badge> : null}
              </TabsTrigger>
            ))}
          </TabsList>
          <div class="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
                <IconLayoutColumns />
                <span class="hidden lg:inline">Customize Columns</span>
                <span class="lg:hidden">Columns</span>
                <IconChevronDown />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" class="w-56">
                <DropdownMenuCheckboxItem class="capitalize" checked={type} onCheckedChange={(on) => (type = on)}>type</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem class="capitalize" checked={status} onCheckedChange={(on) => (status = on)}>status</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem class="capitalize" checked={target} onCheckedChange={(on) => (target = on)}>target</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem class="capitalize" checked={limit} onCheckedChange={(on) => (limit = on)}>limit</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem class="capitalize" checked={reviewer} onCheckedChange={(on) => (reviewer = on)}>reviewer</DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline" size="sm">
              <IconPlus />
              <span class="hidden lg:inline">Add Section</span>
            </Button>
          </div>
        </div>
        <TabsContent value="outline" class="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6">
          <Sections />
        </TabsContent>
        {views.slice(1).map(({ value }) => (
          <TabsContent value={value} class="flex flex-col px-4 lg:px-6">
            <div class="aspect-video w-full flex-1 rounded-lg border border-dashed" />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
