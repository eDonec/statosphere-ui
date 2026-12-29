import {
  FileTextIcon,
  ImageIcon,
  MoreVerticalIcon,
  SearchIcon,
  VideoIcon,
} from "@statosphere/ui/icons/lucide"

import { Badge } from "@statosphere/ui/badge"
import { Button } from "@statosphere/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@statosphere/ui/card"
import { Checkbox } from "@statosphere/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@statosphere/ui/table"

import { type Asset, ASSETS, type AssetType } from "../media-library/data"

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

function AssetRow({ asset }: { asset: Asset }) {
  let selected = $state(asset.id === "1")

  return (
    <TableRow
      data-state={selected ? "selected" : undefined}
      class="cursor-pointer"
      onClick={(event) => {
        if (
          !(event.target as Element).closest(
            "[data-slot=checkbox],[data-slot^=dropdown-menu]"
          )
        )
          selected = !selected
      }}
    >
      <TableCell class="pl-6">
        <Checkbox
          checked={selected}
          aria-label={`Select ${asset.name}`}
          onCheckedChange={(checked) => (selected = checked)}
        />
      </TableCell>
      <TableCell>
        <div class="relative flex aspect-4/3 w-16 items-center justify-center bg-muted/60 ring-1 ring-border/70 ring-inset">
          {asset.duration ? (
            <span class="absolute right-1 bottom-1 bg-foreground/90 px-1 text-[0.5rem] font-semibold tracking-wider text-background">
              {asset.duration}
            </span>
          ) : null}
          <AssetTypeIcon
            type={asset.type}
            class="size-4 text-muted-foreground/60"
          />
        </div>
      </TableCell>
      <TableCell class="text-sm font-medium text-foreground">
        {asset.name}
      </TableCell>
      <TableCell>
        <Badge
          variant="outline"
          class="border px-2 py-0.5 text-[0.625rem]"
        >
          {asset.type}
        </Badge>
      </TableCell>
      <TableCell class="text-sm">{asset.dimensions}</TableCell>
      <TableCell class="text-sm">{asset.size}</TableCell>
      <TableCell>{asset.uploadedBy}</TableCell>
      <TableCell class="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {asset.date}
      </TableCell>
      <TableCell class="pr-6 text-right">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="icon-xs" />}
            aria-label={`Open actions for ${asset.name}`}
          >
            <MoreVerticalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Preview</DropdownMenuItem>
            <DropdownMenuItem>Download</DropdownMenuItem>
            <DropdownMenuItem variant="destructive">
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}

export function AssetTable() {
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
      <CardContent class="px-0 py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-10 pl-6" aria-label="Select" />
              <TableHead class="w-20" aria-label="Preview" />
              <TableHead>Filename</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Dimensions</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Uploaded By</TableHead>
              <TableHead>Date</TableHead>
              <TableHead class="w-10 pr-6" aria-label="Actions" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {ASSETS.map((asset) => (
              <AssetRow asset={asset} />
            ))}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter class="justify-center py-4">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#" text="" />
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
              <PaginationNext href="#" text="" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </CardFooter>
    </Card>
  )
}
