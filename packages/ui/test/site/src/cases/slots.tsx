import { Button } from "@statosphere/ui/button";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger } from "@statosphere/ui/combobox";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@statosphere/ui/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { ScrollArea } from "@statosphere/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@statosphere/ui/tooltip";
import { record } from "../record";

export const Handler = () => (
  <Drawer>
    <DrawerTrigger onClick={() => record("click")}>Open</DrawerTrigger>
    <DrawerContent><DrawerTitle>Title</DrawerTitle></DrawerContent>
  </Drawer>
);

export const HandlerOnRender = () => (
  <Drawer>
    <DrawerTrigger render={<Button variant="outline" />} onClick={() => record("click")}>Open</DrawerTrigger>
    <DrawerContent><DrawerTitle>Title</DrawerTitle></DrawerContent>
  </Drawer>
);

export const TooltipDisabled = () => {
  let disabled = $state(false);
  return (
    <div>
      <Tooltip defaultOpen disabled={disabled}>
        <TooltipTrigger>Open</TooltipTrigger>
        <TooltipContent data-testid="content">Content</TooltipContent>
      </Tooltip>
      <button type="button" onClick={() => (disabled = !disabled)}>Disable</button>
    </div>
  );
};

export const ComboboxDisabled = () => {
  let disabled = $state(true);
  return (
    <div>
      <Combobox disabled={disabled} defaultValue="Apple"><ComboboxTrigger aria-label="Fruit" /><ComboboxContent><ComboboxInput showTrigger={false} aria-label="Search" /><ComboboxList><ComboboxItem value="Apple">Apple</ComboboxItem></ComboboxList></ComboboxContent></Combobox>
      <button type="button" onClick={() => (disabled = !disabled)}>Toggle</button>
    </div>
  );
};

export const TooltipDisabledApart = () => {
  let disabled = $state(false);
  return (
    <div>
      <TooltipTrigger handle="tip" id="first" delay={0}>One</TooltipTrigger>
      <TooltipTrigger handle="tip" delay={0}>Two</TooltipTrigger>
      <Tooltip handle="tip" defaultOpen defaultTriggerId="first" disabled={disabled}>
        <TooltipContent data-testid="content">Content</TooltipContent>
      </Tooltip>
      <button type="button" onClick={() => (disabled = !disabled)}>Disable</button>
    </div>
  );
};

export const TooltipTracks = () => {
  let tracks = $state(true);
  return (
    <div style="padding: 100px">
      <Tooltip trackCursorAxis={tracks ? "x" : "none"}>
        <TooltipTrigger delay={0} style={{ width: "300px" }}>Open</TooltipTrigger>
        <TooltipContent data-testid="content">Content</TooltipContent>
      </Tooltip>
      <button type="button" onClick={() => (tracks = false)}>Stop</button>
    </div>
  );
};

export const TooltipCloseDelay = () => {
  let closeDelay = $state(100);
  return (
    <div style="padding: 100px">
      <TooltipProvider closeDelay={closeDelay}>
        <Tooltip>
          <TooltipTrigger>Open</TooltipTrigger>
          <TooltipContent data-testid="content">Content</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <button type="button" onClick={() => (closeDelay = 1000)}>Later</button>
    </div>
  );
};

export const ScrollThreshold = () => {
  let start = $state(5);
  return (
    <div>
      <ScrollArea overflowEdgeThreshold={{ yStart: start }} style={{ width: "200px", height: "200px" }}>
        <div style="width: 1000px; height: 1000px" />
      </ScrollArea>
      <button type="button" onClick={() => (start = 20)}>Raise</button>
    </div>
  );
};

export const ComboboxPopupId = () => (
  <div>
    <Combobox defaultOpen>
      <ComboboxTrigger aria-label="Fruit" />
      <ComboboxContent render={<div id="custom-render-id" />}><ComboboxInput showTrigger={false} aria-label="Search" /><ComboboxList><ComboboxItem value="Apple">Apple</ComboboxItem></ComboboxList></ComboboxContent>
    </Combobox>
  </div>
);

const tip = <TooltipContent data-testid="tip">Tip</TooltipContent>;
export const TipOnPopover = () => (
  <div class="p-40">
    <Popover>
      <Tooltip><TooltipTrigger delay={0} render={<PopoverTrigger render={<Button />} />}>Open</TooltipTrigger>{tip}</Tooltip>
      <PopoverContent data-testid="content">Content</PopoverContent>
    </Popover>
  </div>
);
export const TipOnMenu = () => (
  <div class="p-40">
    <DropdownMenu>
      <Tooltip><TooltipTrigger delay={0} render={<DropdownMenuTrigger render={<Button />} />}>Open</TooltipTrigger>{tip}</Tooltip>
      <DropdownMenuContent data-testid="content"><DropdownMenuItem>Item</DropdownMenuItem></DropdownMenuContent>
    </DropdownMenu>
  </div>
);
export const TipOnDialog = () => (
  <div class="p-40">
    <Dialog>
      <Tooltip><TooltipTrigger delay={0} render={<DialogTrigger render={<Button />} />}>Open</TooltipTrigger>{tip}</Tooltip>
      <DialogContent data-testid="content"><DialogTitle>Title</DialogTitle></DialogContent>
    </Dialog>
  </div>
);
