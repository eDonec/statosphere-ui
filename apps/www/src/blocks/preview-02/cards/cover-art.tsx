import { cn } from "@statosphere/ui/lib/cn"

import { buttonVariants } from "@statosphere/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
} from "@statosphere/ui/card"
import { Item } from "@statosphere/ui/item"
import { Label } from "@statosphere/ui/label"
import { Icon } from "@statosphere/ui/icons"

export function CoverArt() {
  return (
    <Card>
      <CardContent class="flex flex-col gap-3">
        <Label
          for="cover-art"
          class="text-center text-xs font-normal tracking-wider text-muted-foreground uppercase"
        >
          Cover Art
        </Label>
        <Item class="aspect-square" variant="outline">
          <label
            for="cover-art"
            class="flex size-full cursor-pointer items-center justify-center"
          >
            <Icon
              lucide="ImageIcon"
              tabler="IconPhoto"
              hugeicons="Image01Icon"
              phosphor="ImageIcon"
              remixicon="RiImageLine"
              class="size-10 text-muted-foreground/50"
            />
          </label>
        </Item>
        <input
          id="cover-art"
          type="file"
          accept="image/jpeg,image/png"
          class="sr-only"
        />
      </CardContent>
      <CardFooter class="flex-col gap-2">
        <label
          for="cover-art"
          data-slot="button"
          class={cn(
            buttonVariants({ variant: "secondary" }),
            "w-full cursor-pointer"
          )}
        >
          Upload Artwork
        </label>
        <CardDescription class="text-center text-xs">
          Minimum 3000 × 3000px
          <br />
          JPEG or PNG only
        </CardDescription>
      </CardFooter>
    </Card>
  )
}
