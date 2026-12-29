import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@statosphere/ui/carousel";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from "@statosphere/ui/command";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@statosphere/ui/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { toast as sonner } from "@statosphere/ui/lib/sonner";
import { toast } from "@statosphere/ui/lib/toast";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Toaster as Sonner } from "@statosphere/ui/sonner";
import { Toaster } from "@statosphere/ui/toast";
import type { Children } from "statosphere";

const rows = Array.from({ length: 40 }, (_, at) => `Row ${at + 1}`);
const text = "A line that is long enough to need two lines in the width of a toast, and then some more of it";
const Room = ({ children, dir }: { children: Children; dir?: "rtl" }) => <div dir={dir} style="padding: 260px 300px">{children}</div>;

const Picked = () => (
  <Select items={rows.map((row) => ({ label: row, value: row }))} defaultValue="Row 12" defaultOpen>
    <SelectTrigger aria-label="Row"><SelectValue /></SelectTrigger>
    <SelectContent>{rows.map((row) => <SelectItem value={row}>{row}</SelectItem>)}</SelectContent>
  </Select>
);
export const SelectOver = () => <Room><Picked /></Room>;
export const SelectOverRtl = () => <Room dir="rtl"><Picked /></Room>;
export const SelectBelow = () => (
  <Room>
    <Select items={rows.map((row) => ({ label: row, value: row }))} defaultValue="Row 30" defaultOpen>
      <SelectTrigger aria-label="Row"><SelectValue /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>{rows.map((row) => <SelectItem value={row}>{row}</SelectItem>)}</SelectContent>
    </Select>
  </Room>
);

const Card = ({ side }: { side: "top" | "bottom" | "left" | "right" }) => (
  <Popover defaultOpen>
    <PopoverTrigger>Open</PopoverTrigger>
    <PopoverContent side={side}>Content</PopoverContent>
  </Popover>
);
export const PopoverTop = () => <Room><Card side="top" /></Room>;
export const PopoverRight = () => <Room><Card side="right" /></Room>;
export const PopoverTurned = () => <Card side="top" />;
export const MenuRight = () => (
  <Room>
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent side="right"><DropdownMenuItem>Item</DropdownMenuItem></DropdownMenuContent>
    </DropdownMenu>
  </Room>
);
export const HoverLines = () => (
  <Room>
    <p style="width: 160px">
      Some words before <HoverCard defaultOpen><HoverCardTrigger href="#there">a link that takes more than one line</HoverCardTrigger><HoverCardContent side="top">Card</HoverCardContent></HoverCard>
    </p>
  </Room>
);

export const ComboboxFar = () => (
  <Room>
    <Combobox items={rows} defaultValue="Row 30" defaultOpen>
      <ComboboxInput aria-label="Row" />
      <ComboboxContent><ComboboxList>{rows.map((row) => <ComboboxItem value={row}>{row}</ComboboxItem>)}</ComboboxList></ComboboxContent>
    </Combobox>
  </Room>
);

export const CommandWrapped = () => (
  <Command>
    <CommandInput value="ap" />
    <CommandList>
      <div class="contents">
        <CommandGroup heading="Far"><CommandItem>A long way to the pear</CommandItem></CommandGroup>
        <CommandGroup heading="Near"><CommandItem>Apricot</CommandItem><CommandItem>Apple</CommandItem></CommandGroup>
      </div>
    </CommandList>
  </Command>
);

export const CarouselFlush = () => (
  <div style="padding: 60px">
    <Carousel style="width: 300px">
      <CarouselContent class="ml-0">
        {[1, 2, 3, 4].map((number) => <CarouselItem class="pl-0"><div style="height: 120px">{number}</div></CarouselItem>)}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  </div>
);

const Sheet = ({ height, children, snap }: { height: number; children?: Children; snap?: boolean }) => (
  <Drawer defaultOpen {...(snap ? { snapPoints: ["200px", 0.5, 1] as const } : {})}>
    <DrawerTrigger>Open</DrawerTrigger>
    <DrawerContent>
      <DrawerTitle>Drawer</DrawerTitle>
      <div style={`height: ${height}px`}>{children}</div>
    </DrawerContent>
  </Drawer>
);
export const DrawerSnapped = () => <Sheet height={300} snap />;
export const DrawersNested = () => (
  <Sheet height={300}>
    <Sheet height={160} />
  </Sheet>
);

function Say({ how }: { how: "sonner" | "toast" }) {
  $effect(() => {
    for (const line of ["Short", text, "Last"]) {
      if (how === "sonner") sonner(line, { description: text, duration: Infinity });
      else toast.add({ title: line, description: text, timeout: 0 });
    }
  });
  return <span hidden />;
}
export const Sonners = () => (
  <>
    <Sonner expand />
    <Say how="sonner" />
  </>
);
export const Toasts = () => (
  <>
    <Toaster timeout={0} />
    <Say how="toast" />
  </>
);
