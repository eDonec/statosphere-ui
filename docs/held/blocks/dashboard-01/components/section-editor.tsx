import { Button } from "@statosphere/ui/button"
import {
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@statosphere/ui/drawer"
import { Input } from "@statosphere/ui/input"
import { Label } from "@statosphere/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@statosphere/ui/select"
import { Separator } from "@statosphere/ui/separator"
import { Icon } from "@statosphere/ui/icons"

export interface Section {
  id: number
  header: string
  type: string
  status: string
  target: string
  limit: string
  reviewer: string
}

const types = [
  { label: "Table of Contents", value: "Table of Contents" },
  { label: "Executive Summary", value: "Executive Summary" },
  { label: "Technical Approach", value: "Technical Approach" },
  { label: "Design", value: "Design" },
  { label: "Capabilities", value: "Capabilities" },
  { label: "Focus Documents", value: "Focus Documents" },
  { label: "Narrative", value: "Narrative" },
  { label: "Cover Page", value: "Cover Page" },
]

const statuses = [
  { label: "Done", value: "Done" },
  { label: "In Progress", value: "In Progress" },
  { label: "Not Started", value: "Not Started" },
]

const reviewers = [
  { label: "Eddie Lake", value: "Eddie Lake" },
  { label: "Jamik Tashpulatov", value: "Jamik Tashpulatov" },
  { label: "Emily Whalen", value: "Emily Whalen" },
]

export function SectionEditor({ item }: { item: Section }) {
  let phone = $state(false)
  let header = $state(item.header)
  let type = $state(item.type)
  let status = $state(item.status)
  let target = $state(item.target)
  let limit = $state(item.limit)
  let reviewer = $state(item.reviewer)

  $client(() => {
    const query = matchMedia("(max-width: 767px)")
    phone = query.matches
    query.addEventListener("change", (event) => (phone = event.matches))
  })

  $effect(() => {
    header = item.header
    type = item.type
    status = item.status
    target = item.target
    limit = item.limit
    reviewer = item.reviewer
  })

  return (
    <DrawerContent
      data-swipe-direction={phone ? "down" : "right"}
      data-swipe-axis={phone ? "y" : "x"}
    >
      <DrawerHeader class="gap-1">
        <DrawerTitle>{item.header}</DrawerTitle>
        <DrawerDescription>
          Showing total visitors for the last 6 months
        </DrawerDescription>
      </DrawerHeader>
      <div class="flex flex-col gap-4 overflow-y-auto px-4 text-sm">
        <div class="contents max-md:hidden">
          <div data-later="chart" class="aspect-video w-full" />
          <Separator />
          <div class="grid gap-2">
            <div class="flex gap-2 leading-none font-medium">
              Trending up by 5.2% this month{" "}
              <Icon lucide="TrendingUpIcon" tabler="IconTrendingUp" hugeicons="ChartUpIcon" phosphor="TrendUpIcon" remixicon="RiArrowUpLine" class="size-4" />
            </div>
            <div class="text-muted-foreground">
              Showing total visitors for the last 6 months. This is just some
              random text to test the layout. It spans multiple lines and should
              wrap around.
            </div>
          </div>
          <Separator />
        </div>
        <form
          class="flex flex-col gap-4"
          onSubmit={(event) => event.preventDefault()}
        >
          <div class="flex flex-col gap-3">
              <Label for="header">Header</Label>
              <Input id="header" value={header} onInput={(event) => (header = event.currentTarget.value)} />
            </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col gap-3">
              <Label for="type">Type</Label>
              <Select
                value={type}
                onValueChange={(value) => (type = value ?? "")}
                items={types}
              >
                <SelectTrigger id="type" class="w-full">
                  <SelectValue placeholder="Select a type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {types.map((option) => (
                      <SelectItem value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div class="flex flex-col gap-3">
              <Label for="status">Status</Label>
              <Select
                value={status}
                onValueChange={(value) => (status = value ?? "")}
                items={statuses}
              >
                <SelectTrigger id="status" class="w-full">
                  <SelectValue placeholder="Select a status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {statuses.map((option) => (
                      <SelectItem value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col gap-3">
              <Label for="target">Target</Label>
              <Input id="target" value={target} onInput={(event) => (target = event.currentTarget.value)} />
            </div>
            <div class="flex flex-col gap-3">
              <Label for="limit">Limit</Label>
              <Input id="limit" value={limit} onInput={(event) => (limit = event.currentTarget.value)} />
            </div>
          </div>
          <div class="flex flex-col gap-3">
              <Label for="reviewer">Reviewer</Label>
              <Select
                value={reviewer}
                onValueChange={(value) => (reviewer = value ?? "")}
                items={reviewers}
              >
                <SelectTrigger id="reviewer" class="w-full">
                  <SelectValue placeholder="Select a reviewer" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {reviewers.map((option) => (
                      <SelectItem value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
        </form>
      </div>
      <DrawerFooter>
        <Button>Submit</Button>
        <DrawerClose render={<Button variant="outline" />}>Done</DrawerClose>
      </DrawerFooter>
    </DrawerContent>
  )
}
