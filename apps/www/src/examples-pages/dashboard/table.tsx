import { Badge } from "@statosphere/ui/badge";
import { Button } from "@statosphere/ui/button";
import { Checkbox } from "@statosphere/ui/checkbox";
import { Drawer, DrawerTrigger } from "@statosphere/ui/drawer";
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
import { toast } from "@statosphere/ui/lib/sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@statosphere/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@statosphere/ui/tabs";
import { SectionEditor } from "../../blocks/dashboard-01/components/section-editor";
import { type Section, sections } from "./data";

const views = [
  { value: "outline", label: "Outline" },
  { value: "past-performance", label: "Past Performance", count: 3 },
  { value: "key-personnel", label: "Key Personnel", count: 2 },
  { value: "focus-documents", label: "Focus Documents" },
];

const size = 10;
const sizes = ["10", "20", "30", "40", "50"].map((value) => ({ value, label: value }));
const reviewers = ["Eddie Lake", "Jamik Tashpulatov"].map((value) => ({ value, label: value }));

const save = (header: string) =>
  toast.promise(new Promise((done) => setTimeout(done, 1000)), { loading: `Saving ${header}`, success: "Done", error: "Error" });

const Amount = ({ id, header, label, value }: { id: string; header: string; label: string; value: string }) => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      save(header);
    }}
  >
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

const Row = ({ item, onOpen }: { item: Section; onOpen: () => void }) => (
  <TableRow class="relative z-0">
    <TableCell>
      <Button variant="ghost" size="icon" class="size-7 text-muted-foreground hover:bg-transparent">
        <IconGripVertical class="size-3 text-muted-foreground" />
        <span class="sr-only">Drag to reorder</span>
      </Button>
    </TableCell>
    <TableCell>
      <div class="flex items-center justify-center">
        <Checkbox aria-label="Select row" />
      </div>
    </TableCell>
    <TableCell>
      <DrawerTrigger render={<Button variant="link" class="w-fit px-0 text-start text-foreground" onClick={onOpen} />}>{item.header}</DrawerTrigger>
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
      <Amount id={`${item.id}-target`} header={item.header} label="Target" value={item.target} />
    </TableCell>
    <TableCell data-column="limit">
      <Amount id={`${item.id}-limit`} header={item.header} label="Limit" value={item.limit} />
    </TableCell>
    <TableCell data-column="reviewer">
      {item.reviewer === "Assign reviewer" ? (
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
      ) : (
        item.reviewer
      )}
    </TableCell>
    <TableCell>
      <RowMenu />
    </TableCell>
  </TableRow>
);

const Rows = ({ onOpen }: { onOpen: (item: Section) => void }) => (
  <Table>
    <TableHeader class="sticky top-0 z-10 bg-muted">
      <TableRow>
        <TableHead />
        <TableHead>
          <div class="flex items-center justify-center">
            <Checkbox aria-label="Select all" />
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
      {sections.slice(0, size).map((item) => (
        <Row item={item} onOpen={() => onOpen(item)} />
      ))}
    </TableBody>
  </Table>
);

const Pages = () => (
  <div class="flex items-center justify-between px-4">
    <div class="hidden flex-1 text-sm text-muted-foreground lg:flex">0 of {sections.length} row(s) selected.</div>
    <div class="flex w-full items-center gap-8 lg:w-fit">
      <div class="hidden items-center gap-2 lg:flex">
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
        Page 1 of {Math.ceil(sections.length / size)}
      </div>
      <div class="ms-auto flex items-center gap-2 lg:ms-0">
        <Button variant="outline" class="hidden h-8 w-8 p-0 lg:flex" disabled>
          <span class="sr-only">Go to first page</span>
          <IconChevronsLeft />
        </Button>
        <Button variant="outline" size="icon" class="size-8" disabled>
          <span class="sr-only">Go to previous page</span>
          <IconChevronLeft />
        </Button>
        <Button variant="outline" size="icon" class="size-8" disabled>
          <span class="sr-only">Go to next page</span>
          <IconChevronRight />
        </Button>
        <Button variant="outline" size="icon" class="hidden size-8 lg:flex" disabled>
          <span class="sr-only">Go to last page</span>
          <IconChevronsRight />
        </Button>
      </div>
    </div>
  </div>
);

export function SectionsTable() {
  let edited = $state(sections[0]!);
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
          <Drawer swipeDirection="right">
            <div class="overflow-hidden rounded-lg border">
              <Rows onOpen={(item) => (edited = item)} />
            </div>
            <SectionEditor item={edited} />
          </Drawer>
          <Pages />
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
