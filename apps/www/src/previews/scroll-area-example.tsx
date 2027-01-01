import {
  Example,
  ExampleWrapper,
} from "./example";
import { ScrollArea, ScrollBar } from "@statosphere/ui/scroll-area";
import { Separator } from "@statosphere/ui/separator";

const tags = Array.from({ length: 50 }).map(
  (_, i, a) => `v1.2.0-beta.${a.length - i}`
)

const works = [
  {
    artist: "Petra Novak",
    art: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 40' width='300' height='400'%3E%3Cpath fill='%23fed7aa' d='M0 0h30v40H0z'/%3E%3Cpath fill='%23c2410c' d='M0 30l10-9 8 6 12-12v25H0z'/%3E%3C/svg%3E",
  },
  {
    artist: "Samuel Adeyemi",
    art: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 40' width='300' height='400'%3E%3Cpath fill='%23bfdbfe' d='M0 0h30v40H0z'/%3E%3Cpath fill='%231d4ed8' d='M15 8l11 22H4z'/%3E%3C/svg%3E",
  },
  {
    artist: "Hana Kim",
    art: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 40' width='300' height='400'%3E%3Cpath fill='%23d9f99d' d='M0 0h30v40H0z'/%3E%3Cpath fill='%234d7c0f' d='M5 12h20v16H5z'/%3E%3C/svg%3E",
  },
] as const

export default function ScrollAreaExample() {
  return (
    <ExampleWrapper>
      <ScrollAreaVertical />
      <ScrollAreaHorizontal />
    </ExampleWrapper>
  );
}

function ScrollAreaVertical() {
  return (
    <Example title="Vertical">
      <ScrollArea class="mx-auto h-72 w-48 rounded-md border style-luma:rounded-2xl style-rhea:rounded-2xl">
        <div class="p-4">
          <h4 class="mb-4 text-sm leading-none font-medium">Tags</h4>
          {tags.map((tag) => (
            <>
              <div class="text-sm">{tag}</div>
              <Separator class="my-2" />
            </>
          ))}
        </div>
      </ScrollArea>
    </Example>
  );
}

function ScrollAreaHorizontal() {
  return (
    <Example title="Horizontal">
      <ScrollArea class="mx-auto w-full max-w-96 rounded-md border p-4 style-luma:rounded-2xl style-rhea:rounded-2xl">
        <div class="flex gap-4">
          {works.map((artwork) => (
            <figure class="shrink-0">
              <div class="overflow-hidden rounded-md">
                <img
                  src={artwork.art}
                  alt={`Art by ${artwork.artist}`}
                  class="aspect-[3/4] h-fit w-fit object-cover"
                  width={300}
                  height={400}
                />
              </div>
              <figcaption class="pt-2 text-xs text-muted-foreground">
                Art by{" "}
                <span class="font-semibold text-foreground">
                  {artwork.artist}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </Example>
  );
}
