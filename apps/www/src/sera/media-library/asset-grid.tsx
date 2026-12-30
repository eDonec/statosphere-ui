import { cn } from "@statosphere/ui/lib/cn"
import {
  CheckIcon,
  FileTextIcon,
  ImageIcon,
  SearchIcon,
  VideoIcon,
} from "@statosphere/ui/icons/lucide"

import { Badge } from "@statosphere/ui/badge"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@statosphere/ui/card"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@statosphere/ui/input-group"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@statosphere/ui/pagination"

import { ASSETS, type Asset, type AssetType } from "./data"

function AssetTypeIcon({
  type,
  class: look,
}: {
  type: AssetType
  class?: string
}) {
  if (type === "MP4") {
    return <VideoIcon class={look} />
  }

  if (type === "PDF") {
    return <FileTextIcon class={look} />
  }

  return <ImageIcon class={look} />
}

export function AssetGrid({
  selectedId,
  onSelect,
}: {
  selectedId: string
  onSelect: (id: string) => void
}) {
  return (
    <Card>
      <CardHeader>
        <InputGroup class="w-full">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput placeholder="Search files, tags, or metadata..." />
        </InputGroup>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
          {ASSETS.map((asset) => (
            <AssetGridItem
              key={asset.id}
              asset={asset}
              selected={asset.id === selectedId}
              onSelect={() => onSelect(asset.id)}
            />
          ))}
        </div>
      </CardContent>
      <CardFooter class="justify-center">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" isActive>
                1
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">2</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">3</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </CardFooter>
    </Card>
  )
}

function AssetGridItem({
  asset,
  selected,
  onSelect,
}: {
  asset: Asset
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      class="group flex flex-col gap-2.5 text-left outline-none focus-visible:[&>div:first-child]:ring-2 focus-visible:[&>div:first-child]:ring-ring"
    >
      <div
        class={cn(
          "relative flex aspect-4/3 items-center justify-center bg-muted/60 ring-1 ring-border/70 transition-shadow ring-inset group-hover:ring-foreground/40",
          selected && "ring-2 ring-foreground group-hover:ring-foreground"
        )}
      >
        {selected ? (
          <div class="absolute top-2 left-2 flex size-5 items-center justify-center bg-foreground text-background">
            <CheckIcon class="size-3" />
          </div>
        ) : null}
        <Badge
          variant="outline"
          class="absolute top-2 right-2 border bg-background px-2 py-1 text-[0.625rem]"
        >
          {asset.type}
        </Badge>
        {asset.duration ? (
          <Badge class="absolute bottom-2 left-2 bg-foreground px-2 py-1 text-background">
            {asset.duration}
          </Badge>
        ) : null}
        <AssetTypeIcon
          type={asset.type}
          class="size-7 text-muted-foreground/60"
        />
      </div>
      <div class="flex flex-col gap-0.5 px-0.5">
        <p class="line-clamp-1 text-sm font-medium">{asset.name}</p>
        <p class="text-[0.625rem] font-semibold tracking-wider text-muted-foreground uppercase">
          {asset.date} · {asset.size}
        </p>
      </div>
    </button>
  )
}
