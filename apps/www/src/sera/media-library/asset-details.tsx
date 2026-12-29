import {
  DownloadIcon,
  FileTextIcon,
  ImageIcon,
  PlusIcon,
  VideoIcon,
} from "@statosphere/ui/icons/lucide"

import { Badge } from "@statosphere/ui/badge"
import { Button } from "@statosphere/ui/button"
import { Card, CardContent, CardFooter } from "@statosphere/ui/card"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@statosphere/ui/item"
import { Separator } from "@statosphere/ui/separator"

import { type Asset, type AssetType } from "./data"

const TYPE_LABEL: Record<AssetType, string> = {
  JPEG: "Image / JPEG",
  PNG: "Image / PNG",
  WEBP: "Image / WEBP",
  MP4: "Video / MP4",
  PDF: "Document / PDF",
}

export function AssetDetails({ asset }: { asset: Asset }) {
  return (
    <Card class="gap-0">
      <CardContent class="flex flex-col gap-6">
        <div class="flex aspect-5/4 items-center justify-center bg-muted/60 text-muted-foreground/60 ring-1 ring-border/70 ring-inset">
          {asset.type === "MP4" ? (
            <VideoIcon class="size-8" />
          ) : asset.type === "PDF" ? (
            <FileTextIcon class="size-8" />
          ) : (
            <ImageIcon class="size-8" />
          )}
        </div>
        <h2 class="line-clamp-2 font-heading text-xl tracking-wide">
          {asset.name}
        </h2>
        <Separator />
        <dl class="flex flex-col gap-5 text-sm">
          <div class="flex flex-col gap-1.5">
            <dt class="text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
              Asset Type
            </dt>
            <dd>{TYPE_LABEL[asset.type]}</dd>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5">
              <dt class="text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
                Dimensions
              </dt>
              <dd>{asset.dimensions}</dd>
            </div>
            <div class="flex flex-col gap-1.5">
              <dt class="text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
                File Size
              </dt>
              <dd>{asset.size}</dd>
            </div>
          </div>
        </dl>
        <Separator />
        <div class="flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <h3 class="text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
              Tags
            </h3>
            <Button variant="ghost" size="icon-xs" aria-label="Add tag">
              <PlusIcon />
            </Button>
          </div>
          <div class="flex flex-wrap gap-x-4 gap-y-2">
            {asset.tags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
        </div>
        <Separator />
        <div class="flex flex-col gap-3">
          <h3 class="text-[0.625rem] font-semibold tracking-widest text-muted-foreground uppercase">
            Used In
          </h3>
          <div class="flex flex-col gap-2">
            {asset.usedIn.map((usage) => (
              <Item key={usage.title} variant="outline">
                <ItemContent>
                  <ItemTitle>{usage.title}</ItemTitle>
                  <ItemDescription>{usage.role}</ItemDescription>
                </ItemContent>
              </Item>
            ))}
          </div>
        </div>
      </CardContent>
      <CardFooter class="mt-6 border-t pt-6">
        <Button class="w-full">
          <DownloadIcon data-icon="inline-start" />
          Download
        </Button>
      </CardFooter>
    </Card>
  )
}
