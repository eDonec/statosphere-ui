import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger, ComboboxValue } from "@statosphere/ui/combobox";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Drawer, DrawerContent, DrawerTitle } from "@statosphere/ui/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Popover, PopoverContent, type PopoverContentProps, PopoverTrigger } from "@statosphere/ui/popover";
import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group";
import { Select, SelectContent, type SelectContentProps, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@statosphere/ui/tooltip";
import { record } from "../record";
import tabbable from "../tabbable.client";

const Focused = (props: PopoverContentProps) => (
  <div>
    <button type="button" id="other">Other</button>
    <Popover>
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent data-testid="content" {...props}>
        <button type="button">First</button>
        <button type="button" id="second">Second</button>
      </PopoverContent>
    </Popover>
  </div>
);
export const FocusGiven = () => <Focused initialFocus="second" finalFocus="other" />;
export const FocusLeft = () => <Focused initialFocus={false} finalFocus={false} />;

export function Hides() {
  let hidden = $state(false);
  return (
    <div>
      <Popover defaultOpen>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent data-testid="content">
          <button type="button" style={{ display: hidden ? "none" : "block" }} onClick={() => (hidden = true)}>Hide</button>
          <input aria-label="Field" />
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function Removes() {
  let shown = $state(true);
  return (
    <div>
      <Popover defaultOpen>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent data-testid="content">
          <div>{shown && <button type="button" onPointerDown={() => (shown = false)}>Remove</button>}</div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function TriggerGoes() {
  let open = $state(false);
  let shown = $state(true);
  return (
    <div>
      <button type="button">Fallback</button>
      <Popover open={open} onOpenChange={(next) => {
        if (next) shown = false;
        open = next;
      }}>
        <div>{shown && <PopoverTrigger onMouseDown={(event) => event.preventDefault()}>Goes</PopoverTrigger>}</div>
        <PopoverContent data-testid="content">
          <button type="button" onClick={() => (open = false)}>Close</button>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export const WithCombobox = () => (
  <div>
    <Popover>
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent data-testid="content">
        <Combobox>
          <ComboboxInput aria-label="Fruit" showTrigger={false} />
          <ComboboxContent>
            <ComboboxList>
              {Array.from({ length: 40 }, (_, at) => <ComboboxItem value={`${at}`}>{`${at}`}</ComboboxItem>)}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </PopoverContent>
    </Popover>
    <input aria-label="After" />
  </div>
);

export const WithMenu = () => (
  <Popover>
    <PopoverTrigger>Open</PopoverTrigger>
    <PopoverContent data-testid="content">
      <button type="button">Before</button>
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <button type="button">After</button>
    </PopoverContent>
  </Popover>
);

export function TipGoes() {
  let shown = $state(true);
  return (
    <div>
      <Tooltip defaultOpen onOpenChange={(open) => record("open", open)}>
        <div>{shown && <TooltipTrigger id="first" delay={0}>First</TooltipTrigger>}</div>
        <TooltipTrigger id="second" delay={0}>Second</TooltipTrigger>
        <TooltipContent data-testid="content">Content</TooltipContent>
      </Tooltip>
      <button type="button" onClick={() => (shown = false)}>Remove</button>
    </div>
  );
}

export function TipStaysWithout() {
  let shown = $state(true);
  return (
    <div>
      <Tooltip defaultOpen onOpenChange={(open, event) => {
        record("open", open);
        if (!open) event.preventDefault();
      }}>
        <div>{shown && <TooltipTrigger id="first" delay={0}>First</TooltipTrigger>}</div>
        <TooltipTrigger id="second" delay={0}>Second</TooltipTrigger>
        <TooltipContent data-testid="content">Content</TooltipContent>
      </Tooltip>
      <button type="button" onClick={() => (shown = false)}>Remove</button>
    </div>
  );
}

export function CardGoes() {
  let shown = $state(true);
  return (
    <div>
      <HoverCard defaultOpen onOpenChange={(open) => record("open", open)}>
        <div>{shown && <HoverCardTrigger id="first" href="#1">First</HoverCardTrigger>}</div>
        <HoverCardTrigger id="second" href="#2">Second</HoverCardTrigger>
        <HoverCardContent data-testid="content">Content</HoverCardContent>
      </HoverCard>
      <button type="button" onClick={() => (shown = false)}>Remove</button>
    </div>
  );
}

export function CardStaysWithout() {
  let shown = $state(true);
  return (
    <div>
      <HoverCard defaultOpen onOpenChange={(open, event) => {
        record("open", open);
        if (!open) event.preventDefault();
      }}>
        <div>{shown && <HoverCardTrigger id="first" href="#1">First</HoverCardTrigger>}</div>
        <HoverCardTrigger id="second" href="#2">Second</HoverCardTrigger>
        <HoverCardContent data-testid="content">Content</HoverCardContent>
      </HoverCard>
      <button type="button" onClick={() => (shown = false)}>Remove</button>
    </div>
  );
}

export const Spaced = () => (
  <TooltipProvider timeout={400}>
    <div style="display: flex; gap: 32px; padding: 80px">
      <Tooltip>
        <TooltipTrigger delay={0}>First</TooltipTrigger>
        <TooltipTrigger delay={0}>Second</TooltipTrigger>
        <TooltipTrigger delay={0}>Third</TooltipTrigger>
        <TooltipContent data-testid="content">Content</TooltipContent>
      </Tooltip>
    </div>
  </TooltipProvider>
);

const long = "This is a long text that will wrap across multiple lines in the trigger element of the card";
const bare = { width: "80px", animation: "none", transition: "none" };

export const LineOpen = () => (
  <div style="padding: 120px; width: 420px">
    <HoverCard open>
      <HoverCardTrigger href="#there" delay={0} closeDelay={0} style={{ "line-height": "40px" }}>{long}</HoverCardTrigger>
      <HoverCardContent data-testid="content" sideOffset={5} alignOffset={0} style={bare}>Card</HoverCardContent>
    </HoverCard>
  </div>
);

export const LineLate = () => (
  <div style="padding: 1200px 120px; width: 420px">
    <HoverCard>
      <HoverCardTrigger href="#there" delay={300} closeDelay={0} style={{ "line-height": "40px" }}>{long}</HoverCardTrigger>
      <HoverCardContent data-testid="content" sideOffset={5} alignOffset={0} style={bare}>Card</HoverCardContent>
    </HoverCard>
  </div>
);

export const LineFades = () => (
  <div style="padding: 120px; width: 420px">
    <HoverCard>
      <HoverCardTrigger href="#there" delay={0} closeDelay={0} style={{ "line-height": "40px" }}>{long}</HoverCardTrigger>
      <HoverCardContent data-testid="content" sideOffset={5} alignOffset={0} style={{ width: "80px", animation: "none", transition: "opacity 1s, display 1s allow-discrete, overlay 1s allow-discrete" }}>Card</HoverCardContent>
    </HoverCard>
  </div>
);

export function LineAgain() {
  let open = $state(false);
  let active = $state<string | null>(null);
  return (
    <div style="padding: 120px; width: 420px">
      <HoverCard open={open} triggerId={active} onOpenChange={(next) => (open = next)}>
        <HoverCardTrigger id="long" href="#there" delay={0} closeDelay={0} style={{ "line-height": "40px" }}>{long}</HoverCardTrigger>
        <br />
        <HoverCardTrigger id="longer" href="#there" delay={0} closeDelay={0} style={{ "line-height": "40px" }}>{long}</HoverCardTrigger>
        <HoverCardContent data-testid="content" sideOffset={5} alignOffset={0} style={bare}>Card</HoverCardContent>
      </HoverCard>
      <button type="button" onClick={() => { active = "long"; open = true; }}>Show</button>
      <button type="button" onClick={() => { active = "longer"; open = true; }}>Switch</button>
      <button type="button" onClick={() => (open = false)}>Close</button>
    </div>
  );
}

export const CardsOpen = () => (
  <div style="padding: 60px">
    <HoverCard defaultOpen>
      <HoverCardTrigger href="#1">Parent</HoverCardTrigger>
      <HoverCardContent data-testid="parent">
        <HoverCard defaultOpen>
          <HoverCardTrigger href="#2">Child</HoverCardTrigger>
          <HoverCardContent data-testid="child" side="right">Deep</HoverCardContent>
        </HoverCard>
      </HoverCardContent>
    </HoverCard>
  </div>
);

export const CardsTimed = () => (
  <div style="padding: 60px">
    <HoverCard>
      <HoverCardTrigger href="#1" delay={0} closeDelay={600}>Parent</HoverCardTrigger>
      <HoverCardContent data-testid="parent" class="p-10">
        <HoverCard>
          <HoverCardTrigger href="#2" delay={0} closeDelay={600}>Child</HoverCardTrigger>
          <HoverCardContent data-testid="child" side="right">Deep</HoverCardContent>
        </HoverCard>
      </HoverCardContent>
    </HoverCard>
  </div>
);

export function InDialog() {
  let open = $state(false);
  return (
    <div>
      <Combobox items={["Apple", "Banana", "Apricot"]} inline open={open} onOpenChange={(next) => (open = next)}>
        <Dialog open={open} onOpenChange={(next) => (open = next)}>
          <DialogTrigger><ComboboxValue placeholder="Select a fruit" /></DialogTrigger>
          <DialogContent>
            <DialogTitle>Fruit chooser</DialogTitle>
            <ComboboxInput aria-label="Fruit" showTrigger={false} />
            <ComboboxList>
              <ComboboxItem value="Apple">Apple</ComboboxItem>
              <ComboboxItem value="Banana">Banana</ComboboxItem>
              <ComboboxItem value="Apricot">Apricot</ComboboxItem>
            </ComboboxList>
          </DialogContent>
        </Dialog>
      </Combobox>
    </div>
  );
}

export function SetWhileOpen() {
  let value = $state<string[]>(["apple"]);
  return (
    <div>
      <Combobox multiple value={value} onValueChange={(next) => (value = next)}>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="apple">apple</ComboboxItem>
            <ComboboxItem value="banana">banana</ComboboxItem>
            <ComboboxItem value="cherry">cherry</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <button type="button" onClick={() => (value = ["cherry"])}>Set</button>
    </div>
  );
}

export function MenuSeveral() {
  let open = $state(false);
  let active = $state<string | null>(null);
  return (
    <div style="display: flex; gap: 40px">
      <DropdownMenu open={open} triggerId={active} onOpenChange={(next) => (open = next)}>
        <DropdownMenuTrigger id="first">First</DropdownMenuTrigger>
        <DropdownMenuTrigger id="second">Second</DropdownMenuTrigger>
        <DropdownMenuContent data-testid="content" side="bottom" align="start">
          <DropdownMenuItem>Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <button type="button" onClick={() => { active = "first"; open = true; }}>By the first</button>
      <button type="button" onClick={() => { active = "second"; open = true; }}>By the second</button>
      <button type="button" onClick={() => (open = false)}>Shut</button>
    </div>
  );
}

export function MenuAwaySeveral() {
  let open = $state(false);
  let active = $state<string | null>(null);
  return (
    <div style="display: flex; gap: 40px">
      <DropdownMenuTrigger handle="away" id="first">First</DropdownMenuTrigger>
      <DropdownMenuTrigger handle="away" id="second">Second</DropdownMenuTrigger>
      <DropdownMenu id="away" open={open} triggerId={active} onOpenChange={(next) => (open = next)}>
        <DropdownMenuContent data-testid="content" side="bottom" align="start">
          <DropdownMenuItem>Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <button type="button" onClick={() => { active = "first"; open = true; }}>By the first</button>
      <button type="button" onClick={() => { active = "second"; open = true; }}>By the second</button>
      <button type="button" onClick={() => (open = false)}>Shut</button>
    </div>
  );
}

export function MenuAwayHover() {
  let open = $state(false);
  return (
    <div>
      <DropdownMenuTrigger handle="away" openOnHover delay={0}>Open</DropdownMenuTrigger>
      <DropdownMenu id="away" open={open} onOpenChange={(next) => (open = next)}>
        <DropdownMenuContent data-testid="content">
          <DropdownMenuItem>One</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <button type="button" onClick={() => (open = true)}>Show</button>
    </div>
  );
}

export function Snapped() {
  let open = $state(true);
  let point = $state<number | string | null>("300px");
  return (
    <div>
      <output data-testid="point">{String(point)}</output>
      <Drawer open={open} onOpenChange={(next) => (open = next)} snapPoints={["200px", "300px", 1]} snapPoint={point} onSnapPointChange={(next, event) => {
        record("snap", { next, type: event.type });
        point = next;
      }} showSwipeHandle>
        <DrawerContent data-testid="content">
          <DrawerTitle>Title</DrawerTitle>
          <button type="button" onClick={() => (point = "200px")}>Low</button>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export const SnapHeld = () => (
  <Drawer defaultOpen snapPoints={["200px", "300px", 1]} snapPoint="300px" onSnapPointChange={(next) => record("snap", next)} showSwipeHandle>
    <DrawerContent data-testid="content">
      <DrawerTitle>Title</DrawerTitle>
    </DrawerContent>
  </Drawer>
);

const fruits = Array.from({ length: 30 }, (_, at) => `Fruit ${at}`);

export const DrawerWithCombobox = () => (
  <Drawer defaultOpen onOpenChange={(open) => record("open", open)}>
    <DrawerContent data-testid="content">
      <DrawerTitle>Title</DrawerTitle>
      <Combobox>
        <ComboboxInput aria-label="Fruit" showTrigger={false} />
        <ComboboxContent>
          <ComboboxList style={{ "max-height": "80px" }}>{fruits.map((fruit) => <ComboboxItem key={fruit} value={fruit}>{fruit}</ComboboxItem>)}</ComboboxList>
        </ComboboxContent>
      </Combobox>
    </DrawerContent>
  </Drawer>
);

export const DrawerFalls = () => (
  <Drawer defaultOpen snapPoints={["200px", "300px", 1]} showSwipeHandle onOpenChange={(open) => record("open", open)}>
    <DrawerContent data-testid="content">
      <DrawerTitle>Title</DrawerTitle>
    </DrawerContent>
  </Drawer>
);

export function DrawerGoes() {
  let shown = $state(true);
  return (
    <div>
      {shown && (
        <div>
          <Drawer defaultOpen showSwipeHandle>
            <DrawerContent data-testid="content">
              <DrawerTitle>Title</DrawerTitle>
              <button type="button" onClick={() => (shown = false)}>Remove</button>
            </DrawerContent>
          </Drawer>
        </div>
      )}
    </div>
  );
}

const Chosen = (props: SelectContentProps) => (
  <div>
    <button type="button" id="other">Other</button>
    <Select>
      <SelectTrigger aria-label="Number"><SelectValue placeholder="Pick one" /></SelectTrigger>
      <SelectContent {...props}><SelectItem value="1">One</SelectItem></SelectContent>
    </Select>
  </div>
);
export const SelectGiven = () => <Chosen finalFocus="other" />;
export const SelectLeft = () => <Chosen finalFocus={false} />;

export const Tabbable = () => <div data-testid="place" use={tabbable} />;

const Sizes = () => (
  <RadioGroup defaultValue="large">
    <RadioGroupItem value="small" aria-label="Small" />
    <RadioGroupItem value="large" aria-label="Large" />
  </RadioGroup>
);
export const RadioFirst = () => (
  <div>
    <Popover>
      <PopoverTrigger>Popover</PopoverTrigger>
      <PopoverContent><Sizes /></PopoverContent>
    </Popover>
    <Dialog>
      <DialogTrigger>Dialog</DialogTrigger>
      <DialogContent>
        <DialogTitle>Sizes</DialogTitle>
        <Sizes />
      </DialogContent>
    </Dialog>
  </div>
);

const gaps = ["none", "First", "invisible", "Second", "none", "Third"] as const;
const gap = (name: string) => (name === "none" ? { display: "none" } : name === "invisible" ? { visibility: "hidden" } : {}) as { display?: "none"; visibility?: "hidden" };
export const Gaps = () => (
  <div style="display: flex; gap: 40px">
    <Select>
      <SelectTrigger aria-label="Select"><SelectValue placeholder="Pick one" /></SelectTrigger>
      <SelectContent>{gaps.map((name, at) => <SelectItem value={`${at}`} style={gap(name)}>{name === "none" ? "Fake" : name === "invisible" ? "Sham" : name}</SelectItem>)}</SelectContent>
    </Select>
    <Combobox>
      <ComboboxInput aria-label="Combobox" />
      <ComboboxContent><ComboboxList>{gaps.map((name, at) => <ComboboxItem value={`${at}`} style={gap(name)}>{name === "none" ? "Fake" : name === "invisible" ? "Sham" : name}</ComboboxItem>)}</ComboboxList></ComboboxContent>
    </Combobox>
    <DropdownMenu>
      <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
      <DropdownMenuContent>{gaps.map((name) => <DropdownMenuItem style={gap(name)}>{name === "none" ? "Fake" : name === "invisible" ? "Sham" : name}</DropdownMenuItem>)}</DropdownMenuContent>
    </DropdownMenu>
  </div>
);

const wide = "relative ms-40 after:absolute after:-inset-x-10 after:inset-y-0 after:content-['']";
export const WideMenu = () => (
  <DropdownMenu>
    <DropdownMenuTrigger class={wide}>Open</DropdownMenuTrigger>
    <DropdownMenuContent side="bottom" align="start">
      <DropdownMenuItem>One</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);
export const WideSelect = () => (
  <Select>
    <SelectTrigger aria-label="Open" class={wide}><SelectValue placeholder="Pick one" /></SelectTrigger>
    <SelectContent alignItemWithTrigger={false}>
      <SelectItem value="one">One</SelectItem>
    </SelectContent>
  </Select>
);
export const WideCombobox = () => (
  <Combobox>
    <ComboboxTrigger aria-label="Open" class={wide}>Pick one</ComboboxTrigger>
    <ComboboxContent>
      <ComboboxInput aria-label="Search" showTrigger={false} />
      <ComboboxList>
        <ComboboxItem value="one">One</ComboboxItem>
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
);
