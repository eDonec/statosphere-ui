import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSub, MenubarSubContent, MenubarSubTrigger, MenubarTrigger } from "@statosphere/ui/menubar";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@statosphere/ui/tooltip";
import { record } from "../record";

const still = { width: "200px", height: "100px", animation: "none", transition: "none" };
const Card = ({ side }: { side: "left" | "right" | "top" }) => (
  <div style="position: fixed; left: 500px; top: 300px">
    <HoverCard>
      <HoverCardTrigger delay={0} closeDelay={0} href="#card">
        <span style="display: block; width: 60px; height: 20px">Link</span>
      </HoverCardTrigger>
      <HoverCardContent side={side} sideOffset={30} style={still}>Card</HoverCardContent>
    </HoverCard>
  </div>
);
export const CardLeft = () => <Card side="left" />;
export const CardRight = () => <Card side="right" />;
export const CardTop = () => <Card side="top" />;

export function RowGoes() {
  let there = $state(true);
  let open = $state(false);
  return (
    <div>
      <button type="button">Before</button>
      <Popover open={open} onOpenChange={(next) => (open = next)}>
        {there && <PopoverTrigger>Open</PopoverTrigger>}
        <PopoverContent>
          <button type="button" onClick={() => { there = false; open = false; }}>Remove</button>
        </PopoverContent>
      </Popover>
      <button type="button">After</button>
    </div>
  );
}

export function TooltipGoes() {
  let there = $state(true);
  return (
    <div>
      <TooltipProvider>
        <Tooltip>
          <div>{there && <TooltipTrigger delay={300}>Trigger</TooltipTrigger>}</div>
          <TooltipContent>Text</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <button type="button" onClick={() => (there = false)}>Remove</button>
    </div>
  );
}

const names = Array.from({ length: 80 }, (_, at) => `Row ${at + 1}`);
export const LongSelect = () => (
  <Select defaultValue="Row 60">
    <SelectTrigger aria-label="Row"><SelectValue /></SelectTrigger>
    <SelectContent alignItemWithTrigger={false} style={{ "max-height": "200px" }}>
      {names.map((name) => <SelectItem value={name}>{name}</SelectItem>)}
    </SelectContent>
  </Select>
);
export const LongCombobox = () => (
  <Combobox defaultValue="Row 60">
    <ComboboxInput aria-label="Row" />
    <ComboboxContent>
      <ComboboxList style={{ "max-height": "200px" }}>
        {names.map((name) => <ComboboxItem value={name}>{name}</ComboboxItem>)}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
);

export function Reorders() {
  let items = $state(["1", "2", "3"]);
  return (
    <div>
      <ToggleGroup aria-label="Group">
        {items.map((item) => <ToggleGroupItem key={item} value={item}>{item}</ToggleGroupItem>)}
      </ToggleGroup>
      <button type="button" onClick={() => (items = ["1", "3", "2"])}>Turn</button>
    </div>
  );
}

export const Links = () => (
  <DropdownMenu>
    <DropdownMenuTrigger>Open</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem render={(props) => <a href="#one" {...props} />}>One</DropdownMenuItem>
      <DropdownMenuItem render={(props) => <a href="#two" {...props} />}>Two</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

const plain = { width: "240px", height: "160px" };
export const Nested = () => (
  <div style="margin: 60px">
    <Popover>
      <PopoverTrigger>Open outer</PopoverTrigger>
      <PopoverContent align="start" data-testid="outer" style={plain}>
        <Popover>
          <PopoverTrigger>Open inner</PopoverTrigger>
          <PopoverContent align="start" data-testid="inner" style={{ width: "120px", height: "60px" }}>Inner</PopoverContent>
        </Popover>
        <DropdownMenu>
          <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem closeOnClick={false}>Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <div data-testid="held" onPointerDown={(event) => event.preventDefault()} style="width: 40px; height: 20px">Held</div>
      </PopoverContent>
    </Popover>
    <button type="button">After</button>
  </div>
);

export const RefusesEscape = () => (
  <Dialog onOpenChange={(open, event) => { record("open", open); if (!open) event.preventDefault(); }}>
    <DialogTrigger>Open</DialogTrigger>
    <DialogContent showCloseButton={false}>
      <DialogTitle>Title</DialogTitle>
      <button type="button">Inside</button>
    </DialogContent>
  </Dialog>
);

export const Hovered = () => (
  <div style="margin: 60px">
    <Popover>
      <PopoverTrigger openOnHover delay={0} closeDelay={0}>Open</PopoverTrigger>
      <PopoverContent data-testid="content" style={plain}>
        <button type="button">Inside</button>
      </PopoverContent>
    </Popover>
  </div>
);

const Wrapped = ({ side }: { side: "left" | "right" }) => (
  <div style={{ position: "fixed", left: "400px", top: "200px", width: "200px", "text-align": side === "left" ? "right" : "left", "line-height": "40px" }}>
    <HoverCard>
      <HoverCardTrigger href="#card" delay={0} closeDelay={0}>
        Short<br />A longer line<br />Mid
      </HoverCardTrigger>
      <HoverCardContent side={side} sideOffset={0} style={{ width: "80px", height: "20px", padding: "0", animation: "none", transition: "none" }}>Card</HoverCardContent>
    </HoverCard>
  </div>
);
export const WrappedLeft = () => <Wrapped side="left" />;
export const WrappedRight = () => <Wrapped side="right" />;

export const BarTells = () => (
  <Menubar>
    <MenubarMenu onOpenChange={(open) => record("file", open)}>
      <MenubarTrigger>File</MenubarTrigger>
      <MenubarContent>
        <MenubarItem>One</MenubarItem>
        <MenubarSub onOpenChange={(open) => record("share", open)}>
          <MenubarSubTrigger>Share</MenubarSubTrigger>
          <MenubarSubContent><MenubarItem>Email</MenubarItem></MenubarSubContent>
        </MenubarSub>
      </MenubarContent>
    </MenubarMenu>
    <MenubarMenu onOpenChange={(open) => record("edit", open)}>
      <MenubarTrigger>Edit</MenubarTrigger>
      <MenubarContent><MenubarItem>Undo</MenubarItem></MenubarContent>
    </MenubarMenu>
  </Menubar>
);

const kinds = [{ value: "group", items: [{ value: "a", label: "A" }, { value: null, label: "None of them" }] }];
export const GroupedNone = () => (
  <Select items={kinds}>
    <SelectTrigger aria-label="Kind"><SelectValue placeholder="Placeholder" /></SelectTrigger>
    <SelectContent>
      <SelectGroup>
        {kinds[0]!.items.map(({ value, label }) => <SelectItem value={value}>{label}</SelectItem>)}
      </SelectGroup>
    </SelectContent>
  </Select>
);
