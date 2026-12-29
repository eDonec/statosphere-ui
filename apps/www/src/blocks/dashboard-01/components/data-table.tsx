import { Badge } from "@statosphere/ui/badge"
import { Button } from "@statosphere/ui/button"
import { Checkbox } from "@statosphere/ui/checkbox"
import { Drawer, DrawerTrigger } from "@statosphere/ui/drawer"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu"
import { Input } from "@statosphere/ui/input"
import { Label } from "@statosphere/ui/label"
import { toast } from "@statosphere/ui/lib/sonner"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@statosphere/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@statosphere/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@statosphere/ui/tabs"
import { Icon } from "@statosphere/ui/icons"

import { type Section, SectionEditor } from "./section-editor"
import sortable from "./sortable.client"

declare global {
  namespace JSX {
    interface HandlerEvents {
      onRowMove: CustomEvent<{ from: string; to: string }>
    }
  }
}

const pageSizes = [10, 20, 30, 40, 50]

const reviewers = [
  { label: "Eddie Lake", value: "Eddie Lake" },
  { label: "Jamik Tashpulatov", value: "Jamik Tashpulatov" },
]

const views = [
  { label: "Outline", value: "outline" },
  { label: "Past Performance", value: "past-performance" },
  { label: "Key Personnel", value: "key-personnel" },
  { label: "Focus Documents", value: "focus-documents" },
]

export function DataTable({ data }: { data: Section[] }) {
  let order = $state(data.map((item) => item.id))
  let selected = $state<number[]>([])
  let columns = $state({
    type: true,
    status: true,
    target: true,
    limit: true,
    reviewer: true,
  })
  let page = $state(0)
  let pageSize = $state(10)
  let edited = $state(data[0])

  const pages = $derived(Math.ceil(data.length / pageSize))
  const shown = $derived(
    data
      .toSorted((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
      .slice(page * pageSize, page * pageSize + pageSize)
  )
  const shownIds = $derived(
    order.slice(page * pageSize, page * pageSize + pageSize)
  )
  const picked = $derived(shownIds.filter((id) => selected.includes(id)).length)

  function select(ids: number[], on: boolean) {
    const others = selected.filter((id) => !ids.includes(id))
    selected = on ? [...others, ...ids] : others
  }

  function move(from: number, to: number) {
    const next = order.filter((id) => id !== from)
    next.splice(order.indexOf(to), 0, from)
    order = next
  }

  return (
    <Tabs
      defaultValue="outline"
      class="w-full flex-col justify-start gap-6"
    >
      <div class="flex items-center justify-between px-4 lg:px-6">
        <Label for="view-selector" class="sr-only">
          View
        </Label>
        <Select defaultValue="outline" items={views}>
          <SelectTrigger
            class="flex w-fit @4xl/main:hidden"
            size="sm"
            id="view-selector"
          >
            <SelectValue placeholder="Select a view" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {views.map((view) => (
                <SelectItem value={view.value}>{view.label}</SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <TabsList class="hidden **:data-[slot=badge]:size-5 **:data-[slot=badge]:rounded-full **:data-[slot=badge]:bg-muted-foreground/30 **:data-[slot=badge]:px-1 @4xl/main:flex">
          <TabsTrigger value="outline">Outline</TabsTrigger>
          <TabsTrigger value="past-performance">
            Past Performance <Badge variant="secondary">3</Badge>
          </TabsTrigger>
          <TabsTrigger value="key-personnel">
            Key Personnel <Badge variant="secondary">2</Badge>
          </TabsTrigger>
          <TabsTrigger value="focus-documents">Focus Documents</TabsTrigger>
        </TabsList>
        <div class="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" />}
            >
              <Icon lucide="Columns3Icon" tabler="IconLayoutColumns" hugeicons="LeftToRightListBulletIcon" phosphor="ColumnsIcon" remixicon="RiLayoutColumnLine" data-icon="inline-start" />
              Columns
              <Icon lucide="ChevronDownIcon" tabler="IconChevronDown" hugeicons="ArrowDown01Icon" phosphor="CaretDownIcon" remixicon="RiArrowDownSLine" data-icon="inline-end" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" class="w-32">
              <DropdownMenuCheckboxItem
                class="capitalize"
                checked={columns.type}
                onCheckedChange={(on) => (columns = { ...columns, type: on })}
              >
                type
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                class="capitalize"
                checked={columns.status}
                onCheckedChange={(on) => (columns = { ...columns, status: on })}
              >
                status
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                class="capitalize"
                checked={columns.target}
                onCheckedChange={(on) => (columns = { ...columns, target: on })}
              >
                target
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                class="capitalize"
                checked={columns.limit}
                onCheckedChange={(on) => (columns = { ...columns, limit: on })}
              >
                limit
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                class="capitalize"
                checked={columns.reviewer}
                onCheckedChange={(on) => (columns = { ...columns, reviewer: on })}
              >
                reviewer
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm">
            <Icon lucide="PlusIcon" tabler="IconPlus" hugeicons="Add01Icon" phosphor="PlusIcon" remixicon="RiAddLine" />
            <span class="hidden lg:inline">Add Section</span>
          </Button>
        </div>
      </div>
      <TabsContent
        value="outline"
        class="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6"
      >
        <Drawer swipeDirection="right">
          <div
            class="overflow-hidden rounded-lg border"
            use={sortable}
            onRowMove={(event) =>
              move(Number(event.detail.from), Number(event.detail.to))
            }
          >
            <Table>
              <TableHeader class="sticky top-0 z-10 bg-muted">
                <TableRow>
                  <TableHead />
                  <TableHead>
                    <div class="flex items-center justify-center">
                      <Checkbox
                        checked={picked === shownIds.length}
                        indeterminate={picked > 0 && picked < shownIds.length}
                        onCheckedChange={(on) => select(shownIds, on)}
                        aria-label="Select all"
                      />
                    </div>
                  </TableHead>
                  <TableHead>Header</TableHead>
                  <TableHead hidden={!columns.type}>Section Type</TableHead>
                  <TableHead hidden={!columns.status}>Status</TableHead>
                  <TableHead hidden={!columns.target}>
                    <div class="w-full text-end">Target</div>
                  </TableHead>
                  <TableHead hidden={!columns.limit}>
                    <div class="w-full text-end">Limit</div>
                  </TableHead>
                  <TableHead hidden={!columns.reviewer}>Reviewer</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody class="**:data-[slot=table-cell]:first:w-8">
                {shown.map((item) => (
                  <TableRow
                    key={item.id}
                    data-row={item.id}
                    data-state={selected.includes(item.id) ? "selected" : undefined}
                    class="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80"
                  >
                    <TableCell>
                      <Button
                        data-handle
                        aria-roledescription="sortable"
                        variant="ghost"
                        size="icon"
                        class="size-7 touch-none text-muted-foreground hover:bg-transparent"
                      >
                        <Icon lucide="GripVerticalIcon" tabler="IconGripVertical" hugeicons="DragDropVerticalIcon" phosphor="DotsSixVerticalIcon" remixicon="RiDraggable" class="size-3 text-muted-foreground" />
                        <span class="sr-only">Drag to reorder</span>
                      </Button>
                    </TableCell>
                    <TableCell>
                      <div class="flex items-center justify-center">
                        <Checkbox
                          checked={selected.includes(item.id)}
                          onCheckedChange={(on) => select([item.id], on)}
                          aria-label="Select row"
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <DrawerTrigger
                        render={
                          <Button
                            onClick={() => (edited = { ...item })}
                            variant="link"
                            class="w-fit px-0 text-start text-foreground"
                          />
                        }
                      >
                        {item.header}
                      </DrawerTrigger>
                    </TableCell>
                    <TableCell hidden={!columns.type}>
                      <div class="w-32">
                        <Badge
                          variant="outline"
                          class="px-1.5 text-muted-foreground"
                        >
                          {item.type}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell hidden={!columns.status}>
                      <Badge
                        variant="outline"
                        class="px-1.5 text-muted-foreground"
                      >
                        {item.status === "Done" ? (
                          <Icon lucide="CircleCheckIcon" tabler="IconCircleCheckFilled" hugeicons="CheckmarkCircle01Icon" phosphor="CheckCircleIcon" remixicon="RiCheckboxCircleFill" class="fill-green-500 dark:fill-green-400" />
                        ) : (
                          <Icon lucide="LoaderIcon" tabler="IconLoader" hugeicons="Loading03Icon" phosphor="SpinnerIcon" remixicon="RiLoader4Line" />
                        )}
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell hidden={!columns.target}>
                      <form
                        onSubmit={(event) => {
                          event.preventDefault()
                          toast.promise(
                            new Promise((resolve) => setTimeout(resolve, 1000)),
                            {
                              loading: `Saving ${item.header}`,
                              success: "Done",
                              error: "Error",
                            }
                          )
                        }}
                      >
                        <Label for={`${item.id}-target`} class="sr-only">
                          Target
                        </Label>
                        <Input
                          class="h-8 w-16 border-transparent bg-transparent text-end shadow-none hover:bg-input/30 focus-visible:border focus-visible:bg-background dark:bg-transparent dark:hover:bg-input/30 dark:focus-visible:bg-input/30"
                          value={item.target}
                          id={`${item.id}-target`}
                        />
                      </form>
                    </TableCell>
                    <TableCell hidden={!columns.limit}>
                      <form
                        onSubmit={(event) => {
                          event.preventDefault()
                          toast.promise(
                            new Promise((resolve) => setTimeout(resolve, 1000)),
                            {
                              loading: `Saving ${item.header}`,
                              success: "Done",
                              error: "Error",
                            }
                          )
                        }}
                      >
                        <Label for={`${item.id}-limit`} class="sr-only">
                          Limit
                        </Label>
                        <Input
                          class="h-8 w-16 border-transparent bg-transparent text-end shadow-none hover:bg-input/30 focus-visible:border focus-visible:bg-background dark:bg-transparent dark:hover:bg-input/30 dark:focus-visible:bg-input/30"
                          value={item.limit}
                          id={`${item.id}-limit`}
                        />
                      </form>
                    </TableCell>
                    <TableCell hidden={!columns.reviewer}>
                      {item.reviewer !== "Assign reviewer" ? (
                        item.reviewer
                      ) : (
                        <>
                          <Label for={`${item.id}-reviewer`} class="sr-only">
                            Reviewer
                          </Label>
                          <Select items={reviewers}>
                            <SelectTrigger
                              class="w-38 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate"
                              size="sm"
                              id={`${item.id}-reviewer`}
                            >
                              <SelectValue placeholder="Assign reviewer" />
                            </SelectTrigger>
                            <SelectContent align="end">
                              <SelectGroup>
                                {reviewers.map((reviewer) => (
                                  <SelectItem value={reviewer.value}>
                                    {reviewer.label}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </>
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              class="flex size-8 text-muted-foreground data-open:bg-muted"
                              size="icon"
                            />
                          }
                        >
                          <Icon lucide="EllipsisVerticalIcon" tabler="IconDotsVertical" hugeicons="MoreVerticalCircle01Icon" phosphor="DotsThreeVerticalIcon" remixicon="RiMore2Line" />
                          <span class="sr-only">Open menu</span>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" class="w-32">
                          <DropdownMenuItem>Edit</DropdownMenuItem>
                          <DropdownMenuItem>Make a copy</DropdownMenuItem>
                          <DropdownMenuItem>Favorite</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem variant="destructive">
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <SectionEditor item={edited} />
        </Drawer>
        <div class="flex items-center justify-between px-4">
          <div class="hidden flex-1 text-sm text-muted-foreground lg:flex">
            {`${selected.length} of ${data.length} row(s) selected.`}
          </div>
          <div class="flex w-full items-center gap-8 lg:w-fit">
            <div class="hidden items-center gap-2 lg:flex">
              <Label for="rows-per-page" class="text-sm font-medium">
                Rows per page
              </Label>
              <Select
                defaultValue="10"
                onValueChange={(value) => {
                  pageSize = Number(value)
                  page = 0
                }}
                items={pageSizes.map((size) => ({
                  label: `${size}`,
                  value: `${size}`,
                }))}
              >
                <SelectTrigger size="sm" class="w-20" id="rows-per-page">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent side="top">
                  <SelectGroup>
                    {pageSizes.map((size) => (
                      <SelectItem value={`${size}`}>{size}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div class="flex w-fit items-center justify-center text-sm font-medium">
              {`Page ${page + 1} of ${pages}`}
            </div>
            <div class="ms-auto flex items-center gap-2 lg:ms-0">
              <Button
                variant="outline"
                class="hidden h-8 w-8 p-0 lg:flex"
                onClick={() => (page = 0)}
                disabled={page === 0}
              >
                <span class="sr-only">Go to first page</span>
                <Icon lucide="ChevronsLeftIcon" tabler="IconChevronsLeft" hugeicons="ArrowLeftDoubleIcon" phosphor="CaretDoubleLeftIcon" remixicon="RiSkipLeftLine" class="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                class="size-8"
                size="icon"
                onClick={() => (page = page - 1)}
                disabled={page === 0}
              >
                <span class="sr-only">Go to previous page</span>
                <Icon lucide="ChevronLeftIcon" tabler="IconChevronLeft" hugeicons="ArrowLeft01Icon" phosphor="CaretLeftIcon" remixicon="RiArrowLeftSLine" class="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                class="size-8"
                size="icon"
                onClick={() => (page = page + 1)}
                disabled={page >= pages - 1}
              >
                <span class="sr-only">Go to next page</span>
                <Icon lucide="ChevronRightIcon" tabler="IconChevronRight" hugeicons="ArrowRight01Icon" phosphor="CaretRightIcon" remixicon="RiArrowRightSLine" class="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                class="hidden size-8 lg:flex"
                size="icon"
                onClick={() => (page = pages - 1)}
                disabled={page >= pages - 1}
              >
                <span class="sr-only">Go to last page</span>
                <Icon lucide="ChevronsRightIcon" tabler="IconChevronsRight" hugeicons="ArrowRightDoubleIcon" phosphor="CaretDoubleRightIcon" remixicon="RiSkipRightLine" class="rtl:rotate-180" />
              </Button>
            </div>
          </div>
        </div>
      </TabsContent>
      {["past-performance", "key-personnel", "focus-documents"].map((view) => (
        <TabsContent value={view} class="flex flex-col px-4 lg:px-6">
          <div class="aspect-video w-full flex-1 rounded-lg border border-dashed" />
        </TabsContent>
      ))}
    </Tabs>
  )
}
