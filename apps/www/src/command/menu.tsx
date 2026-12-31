import { Button } from "@statosphere/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@statosphere/ui/command";
import { Dialog, DialogDescription, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { CornerDownLeftIcon, SquareDashedIcon } from "@statosphere/ui/icons/lucide";
import { IconArrowRight } from "@statosphere/ui/icons/tabler";
import { Separator } from "@statosphere/ui/separator";
import { Spinner } from "@statosphere/ui/spinner";
import { cn } from "@statosphere/ui/lib/cn";
import type { Children } from "statosphere";
import search from "../behaviours/search.client";
import type { Kind } from "./data";

const row =
  "h-9 rounded-md! border border-transparent px-3! aria-selected:border-input [&_svg]:text-muted-foreground aria-selected:bg-input/50 **:data-note:ms-auto **:data-note:text-xs **:data-note:font-normal **:data-note:text-muted-foreground [&_.cn-command-item-indicator]:hidden";

const marks: Record<Kind, Children> = {
  page: <IconArrowRight />,
  component: <div class="aspect-square size-4 rounded-full border border-dashed border-muted-foreground" />,
  style: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path />
    </svg>
  ),
  color: <div class="border-ghost aspect-square size-4 rounded-sm bg-(--color) after:rounded-sm" />,
  block: <SquareDashedIcon />,
  result: null,
};

const Kbd = ({ children, ...props }: { children: Children; "data-modifier"?: boolean }) => (
  <kbd
    {...props}
    class="pointer-events-none flex h-5 items-center justify-center gap-1 rounded border bg-background px-1 font-sans text-[0.7rem] font-medium text-muted-foreground select-none [&_svg:not([class*='size-'])]:size-3"
  >
    {children}
  </kbd>
);

export const CommandMenu = () => (
  <Dialog>
    <DialogTrigger
      render={
        <Button
          variant="outline"
          class="relative hidden h-8 w-full justify-start rounded-lg border-none bg-muted ps-3 text-foreground shadow-none transition-colors hover:bg-muted/50 md:flex md:w-48 lg:w-40 xl:w-64 dark:bg-card"
        />
      }
    >
      <span class="hidden xl:inline-flex">Search documentation...</span>
      <span class="inline-flex xl:hidden">Search...</span>
    </DialogTrigger>
    <DialogPortal class="transition-none">
      <div
        use={search}
        data-slot="dialog-content"
        class="group/search fixed start-1/2 top-[15%] z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 gap-4 rounded-xl bg-background bg-clip-padding p-2 pb-11 shadow-2xl ring-4 ring-neutral-200/80 outline-none sm:max-w-lg rtl:translate-x-1/2 dark:bg-neutral-900 dark:ring-neutral-800"
      >
        <DialogHeader class="sr-only">
          <DialogTitle>Search documentation...</DialogTitle>
          <DialogDescription>Search for a command to run...</DialogDescription>
        </DialogHeader>
        <Command shouldFilter={false} class="rounded-none! bg-transparent p-0 **:data-[slot=command-input-wrapper]:p-0 **:data-[slot=input-group]:min-h-9 **:data-[slot=input-group]:border-input **:data-[slot=input-group]:bg-input/50">
          <div class="relative">
            <CommandInput placeholder="Search documentation..." />
            <Spinner class="pointer-events-none absolute end-3 top-2.5 z-10 hidden size-4 text-muted-foreground group-aria-busy/search:block" />
          </div>
          <CommandList class="no-scrollbar min-h-80 scroll-pt-2 scroll-pb-1.5">
            <CommandEmpty class="py-12 text-center text-sm text-muted-foreground">
              <span class="group-aria-busy/search:hidden">No results found.</span>
              <span class="hidden group-aria-busy/search:inline">Searching...</span>
            </CommandEmpty>
          </CommandList>
        </Command>
        <div class="absolute inset-x-0 bottom-0 z-20 flex h-10 items-center gap-2 rounded-b-xl border-t border-t-neutral-100 bg-neutral-50 px-4 text-xs font-medium text-muted-foreground dark:border-t-neutral-700 dark:bg-neutral-800">
          <div class="flex items-center gap-2">
            <Kbd>
              <CornerDownLeftIcon />
            </Kbd>
            <span data-action />
          </div>
          <div class="hidden min-w-0 items-center gap-2 has-[[data-copy]:not(:empty)]:flex">
            <Separator orientation="vertical" class="h-4! self-center!" />
            <div class="flex min-w-0 items-center gap-1">
              <Kbd data-modifier>⌘</Kbd>
              <Kbd>C</Kbd>
              <span data-copy class="truncate" />
            </div>
          </div>
        </div>
        <template data-group>
          <CommandGroup heading=" " class="p-0! group-data-opening/search:[content-visibility:auto] **:[[data-slot=command-group-heading]]:scroll-mt-16 **:[[data-slot=command-group-heading]]:p-3! **:[[data-slot=command-group-heading]]:pb-1!" />
        </template>
        {Object.entries(marks).map(([kind, mark]) => (
          <template data-row={kind}>
            <CommandItem class={cn(row, kind === "result" ? "font-normal" : "font-medium")}>
              {mark}
              <span data-label class="truncate" />
              <span data-note class={kind === "style" ? "" : "font-mono tabular-nums"} />
            </CommandItem>
          </template>
        ))}
      </div>
      <DialogOverlay class="bg-transparent! backdrop-blur-none!" />
    </DialogPortal>
  </Dialog>
);
