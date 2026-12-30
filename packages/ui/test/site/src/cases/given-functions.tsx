import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";
import { Command, CommandInput, CommandItem, CommandList } from "@statosphere/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { record } from "../record";

export const PopoverSide = () => (
  <Popover>
    <PopoverTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</PopoverTrigger>
    <PopoverContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" align="start" sideOffset={(data) => data.positioner.width + data.anchor.width} alignOffset={0}>Popup</PopoverContent>
  </Popover>
);

export const PopoverAlign = () => (
  <Popover>
    <PopoverTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</PopoverTrigger>
    <PopoverContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" align="start" sideOffset={0} alignOffset={(data) => data.positioner.width}>Popup</PopoverContent>
  </Popover>
);

export const PopoverLeftBySide = () => (
  <Popover>
    <PopoverTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</PopoverTrigger>
    <PopoverContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="left" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</PopoverContent>
  </Popover>
);

export const PopoverLeftByAlign = () => (
  <Popover>
    <PopoverTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</PopoverTrigger>
    <PopoverContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="left" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</PopoverContent>
  </Popover>
);

export const PopoverRightBySide = () => (
  <Popover>
    <PopoverTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</PopoverTrigger>
    <PopoverContent data-testid="content" class="h-[120px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="right" align="start" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</PopoverContent>
  </Popover>
);

export const PopoverRightByAlign = () => (
  <Popover>
    <PopoverTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</PopoverTrigger>
    <PopoverContent data-testid="content" class="h-[120px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="right" align="start" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</PopoverContent>
  </Popover>
);

export const PopoverInlineBySide = () => (
  <Popover>
    <PopoverTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</PopoverTrigger>
    <PopoverContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="inline-start" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</PopoverContent>
  </Popover>
);

export const PopoverInlineByAlign = () => (
  <Popover>
    <PopoverTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</PopoverTrigger>
    <PopoverContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="inline-start" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</PopoverContent>
  </Popover>
);

export const DropdownMenuSide = () => (
  <DropdownMenu>
    <DropdownMenuTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</DropdownMenuTrigger>
    <DropdownMenuContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" align="start" sideOffset={(data) => data.positioner.width + data.anchor.width} alignOffset={0}>Popup</DropdownMenuContent>
  </DropdownMenu>
);

export const DropdownMenuAlign = () => (
  <DropdownMenu>
    <DropdownMenuTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</DropdownMenuTrigger>
    <DropdownMenuContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" align="start" sideOffset={0} alignOffset={(data) => data.positioner.width}>Popup</DropdownMenuContent>
  </DropdownMenu>
);

export const DropdownMenuLeftBySide = () => (
  <DropdownMenu>
    <DropdownMenuTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</DropdownMenuTrigger>
    <DropdownMenuContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="left" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</DropdownMenuContent>
  </DropdownMenu>
);

export const DropdownMenuLeftByAlign = () => (
  <DropdownMenu>
    <DropdownMenuTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</DropdownMenuTrigger>
    <DropdownMenuContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="left" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</DropdownMenuContent>
  </DropdownMenu>
);

export const DropdownMenuRightBySide = () => (
  <DropdownMenu>
    <DropdownMenuTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</DropdownMenuTrigger>
    <DropdownMenuContent data-testid="content" class="h-[120px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="right" align="start" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</DropdownMenuContent>
  </DropdownMenu>
);

export const DropdownMenuRightByAlign = () => (
  <DropdownMenu>
    <DropdownMenuTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</DropdownMenuTrigger>
    <DropdownMenuContent data-testid="content" class="h-[120px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="right" align="start" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</DropdownMenuContent>
  </DropdownMenu>
);

export const DropdownMenuInlineBySide = () => (
  <DropdownMenu>
    <DropdownMenuTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</DropdownMenuTrigger>
    <DropdownMenuContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="inline-start" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</DropdownMenuContent>
  </DropdownMenu>
);

export const DropdownMenuInlineByAlign = () => (
  <DropdownMenu>
    <DropdownMenuTrigger data-testid="trigger" class="fixed! h-[36px]! w-[72px]!">Trigger</DropdownMenuTrigger>
    <DropdownMenuContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="inline-start" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</DropdownMenuContent>
  </DropdownMenu>
);

export const TooltipSide = () => (
  <Tooltip>
    <TooltipTrigger data-testid="trigger" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</TooltipTrigger>
    <TooltipContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" align="start" sideOffset={(data) => data.positioner.width + data.anchor.width} alignOffset={0}>Popup</TooltipContent>
  </Tooltip>
);

export const TooltipAlign = () => (
  <Tooltip>
    <TooltipTrigger data-testid="trigger" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</TooltipTrigger>
    <TooltipContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" align="start" sideOffset={0} alignOffset={(data) => data.positioner.width}>Popup</TooltipContent>
  </Tooltip>
);

export const TooltipLeftBySide = () => (
  <Tooltip>
    <TooltipTrigger data-testid="trigger" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</TooltipTrigger>
    <TooltipContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="left" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</TooltipContent>
  </Tooltip>
);

export const TooltipLeftByAlign = () => (
  <Tooltip>
    <TooltipTrigger data-testid="trigger" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</TooltipTrigger>
    <TooltipContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="left" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</TooltipContent>
  </Tooltip>
);

export const TooltipRightBySide = () => (
  <Tooltip>
    <TooltipTrigger data-testid="trigger" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</TooltipTrigger>
    <TooltipContent data-testid="content" class="h-[120px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="right" align="start" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</TooltipContent>
  </Tooltip>
);

export const TooltipRightByAlign = () => (
  <Tooltip>
    <TooltipTrigger data-testid="trigger" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</TooltipTrigger>
    <TooltipContent data-testid="content" class="h-[120px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="right" align="start" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</TooltipContent>
  </Tooltip>
);

export const TooltipInlineBySide = () => (
  <Tooltip>
    <TooltipTrigger data-testid="trigger" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</TooltipTrigger>
    <TooltipContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="inline-start" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</TooltipContent>
  </Tooltip>
);

export const TooltipInlineByAlign = () => (
  <Tooltip>
    <TooltipTrigger data-testid="trigger" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</TooltipTrigger>
    <TooltipContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="inline-start" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</TooltipContent>
  </Tooltip>
);

export const HoverCardSide = () => (
  <HoverCard>
    <HoverCardTrigger data-testid="trigger" href="#" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</HoverCardTrigger>
    <HoverCardContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" align="start" sideOffset={(data) => data.positioner.width + data.anchor.width} alignOffset={0}>Popup</HoverCardContent>
  </HoverCard>
);

export const HoverCardAlign = () => (
  <HoverCard>
    <HoverCardTrigger data-testid="trigger" href="#" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</HoverCardTrigger>
    <HoverCardContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" align="start" sideOffset={0} alignOffset={(data) => data.positioner.width}>Popup</HoverCardContent>
  </HoverCard>
);

export const HoverCardLeftBySide = () => (
  <HoverCard>
    <HoverCardTrigger data-testid="trigger" href="#" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</HoverCardTrigger>
    <HoverCardContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="left" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</HoverCardContent>
  </HoverCard>
);

export const HoverCardLeftByAlign = () => (
  <HoverCard>
    <HoverCardTrigger data-testid="trigger" href="#" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</HoverCardTrigger>
    <HoverCardContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="left" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</HoverCardContent>
  </HoverCard>
);

export const HoverCardRightBySide = () => (
  <HoverCard>
    <HoverCardTrigger data-testid="trigger" href="#" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</HoverCardTrigger>
    <HoverCardContent data-testid="content" class="h-[120px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="right" align="start" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</HoverCardContent>
  </HoverCard>
);

export const HoverCardRightByAlign = () => (
  <HoverCard>
    <HoverCardTrigger data-testid="trigger" href="#" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</HoverCardTrigger>
    <HoverCardContent data-testid="content" class="h-[120px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="right" align="start" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</HoverCardContent>
  </HoverCard>
);

export const HoverCardInlineBySide = () => (
  <HoverCard>
    <HoverCardTrigger data-testid="trigger" href="#" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</HoverCardTrigger>
    <HoverCardContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="inline-start" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</HoverCardContent>
  </HoverCard>
);

export const HoverCardInlineByAlign = () => (
  <HoverCard>
    <HoverCardTrigger data-testid="trigger" href="#" delay={0} class="fixed! h-[36px]! w-[72px]!">Trigger</HoverCardTrigger>
    <HoverCardContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" side="inline-start" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}>Popup</HoverCardContent>
  </HoverCard>
);

export const SelectSide = () => (
  <Select>
    <SelectTrigger data-testid="trigger" aria-label="Letter" class="fixed! h-[36px]! w-[72px]!"><SelectValue placeholder="Trigger" /></SelectTrigger>
    <SelectContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" alignItemWithTrigger={false} align="start" sideOffset={(data) => data.positioner.width + data.anchor.width} alignOffset={0}><SelectItem value="a">A</SelectItem></SelectContent>
  </Select>
);

export const SelectAlign = () => (
  <Select>
    <SelectTrigger data-testid="trigger" aria-label="Letter" class="fixed! h-[36px]! w-[72px]!"><SelectValue placeholder="Trigger" /></SelectTrigger>
    <SelectContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" alignItemWithTrigger={false} align="start" sideOffset={0} alignOffset={(data) => data.positioner.width}><SelectItem value="a">A</SelectItem></SelectContent>
  </Select>
);

export const SelectLeftBySide = () => (
  <Select>
    <SelectTrigger data-testid="trigger" aria-label="Letter" class="fixed! h-[36px]! w-[72px]!"><SelectValue placeholder="Trigger" /></SelectTrigger>
    <SelectContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" alignItemWithTrigger={false} side="left" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}><SelectItem value="a">A</SelectItem></SelectContent>
  </Select>
);

export const SelectLeftByAlign = () => (
  <Select>
    <SelectTrigger data-testid="trigger" aria-label="Letter" class="fixed! h-[36px]! w-[72px]!"><SelectValue placeholder="Trigger" /></SelectTrigger>
    <SelectContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" alignItemWithTrigger={false} side="left" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}><SelectItem value="a">A</SelectItem></SelectContent>
  </Select>
);

export const SelectRightBySide = () => (
  <Select>
    <SelectTrigger data-testid="trigger" aria-label="Letter" class="fixed! h-[36px]! w-[72px]!"><SelectValue placeholder="Trigger" /></SelectTrigger>
    <SelectContent data-testid="content" class="h-[120px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" alignItemWithTrigger={false} side="right" align="start" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}><SelectItem value="a">A</SelectItem></SelectContent>
  </Select>
);

export const SelectRightByAlign = () => (
  <Select>
    <SelectTrigger data-testid="trigger" aria-label="Letter" class="fixed! h-[36px]! w-[72px]!"><SelectValue placeholder="Trigger" /></SelectTrigger>
    <SelectContent data-testid="content" class="h-[120px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" alignItemWithTrigger={false} side="right" align="start" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}><SelectItem value="a">A</SelectItem></SelectContent>
  </Select>
);

export const SelectInlineBySide = () => (
  <Select>
    <SelectTrigger data-testid="trigger" aria-label="Letter" class="fixed! h-[36px]! w-[72px]!"><SelectValue placeholder="Trigger" /></SelectTrigger>
    <SelectContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" alignItemWithTrigger={false} side="inline-start" sideOffset={(data) => { record("data", data.side, data.align); return 0; }}><SelectItem value="a">A</SelectItem></SelectContent>
  </Select>
);

export const SelectInlineByAlign = () => (
  <Select>
    <SelectTrigger data-testid="trigger" aria-label="Letter" class="fixed! h-[36px]! w-[72px]!"><SelectValue placeholder="Trigger" /></SelectTrigger>
    <SelectContent data-testid="content" class="h-[24px]! min-h-0! w-[52px]! min-w-0! overflow-hidden p-0!" alignItemWithTrigger={false} side="inline-start" alignOffset={(data) => { record("data", data.side, data.align); return 0; }}><SelectItem value="a">A</SelectItem></SelectContent>
  </Select>
);

const chosen = () => document.getElementById("two");
const byKey = (interaction: string) => (interaction === "keyboard" ? document.getElementById("two") : undefined);
const outsideByKey = (interaction: string) => (interaction === "keyboard" ? document.getElementById("outside") : true);
const noted = (interaction: string) => {
  record("first", interaction);
  return false;
};

export const DialogFocusElement = () => (
  <div>
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent showCloseButton={false} data-testid="content" initialFocus={chosen}>
        <DialogTitle>Title</DialogTitle>
        <input id="one" />
        <input id="two" />
        <DialogClose>Close</DialogClose>
      </DialogContent>
    </Dialog>
    <input id="outside" />
  </div>
);

export const PopoverFocusElement = () => (
  <div class="grid gap-40">
    <Popover id="focus">
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent data-testid="content" initialFocus={chosen}>
        <input id="one" />
        <input id="two" />
        <button type="button" popovertarget="focus" popovertargetaction="hide">Close</button>
      </PopoverContent>
    </Popover>
    <input id="outside" />
  </div>
);

export const DialogFocusByKey = () => (
  <div>
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent showCloseButton={false} data-testid="content" initialFocus={byKey}>
        <DialogTitle>Title</DialogTitle>
        <input id="one" />
        <input id="two" />
        <DialogClose>Close</DialogClose>
      </DialogContent>
    </Dialog>
    <input id="outside" />
  </div>
);

export const DialogFocusByKeyLoose = () => (
  <div>
    <Dialog modal={false}>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent showCloseButton={false} data-testid="content" initialFocus={byKey}>
        <DialogTitle>Title</DialogTitle>
        <input id="one" />
        <input id="two" />
        <DialogClose>Close</DialogClose>
      </DialogContent>
    </Dialog>
    <input id="outside" />
  </div>
);

export const PopoverFocusByKey = () => (
  <div class="grid gap-40">
    <Popover id="focus">
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent data-testid="content" initialFocus={byKey}>
        <input id="one" />
        <input id="two" />
        <button type="button" popovertarget="focus" popovertargetaction="hide">Close</button>
      </PopoverContent>
    </Popover>
    <input id="outside" />
  </div>
);

export const DialogFocusNoted = () => (
  <div>
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent showCloseButton={false} data-testid="content" initialFocus={noted}>
        <DialogTitle>Title</DialogTitle>
        <input id="one" />
        <input id="two" />
        <DialogClose>Close</DialogClose>
      </DialogContent>
    </Dialog>
    <input id="outside" />
  </div>
);

export const PopoverFocusNoted = () => (
  <div class="grid gap-40">
    <Popover id="focus">
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent data-testid="content" initialFocus={noted}>
        <input id="one" />
        <input id="two" />
        <button type="button" popovertarget="focus" popovertargetaction="hide">Close</button>
      </PopoverContent>
    </Popover>
    <input id="outside" />
  </div>
);

export const DialogFocusYes = () => (
  <div>
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent showCloseButton={false} data-testid="content" initialFocus={() => true}>
        <DialogTitle>Title</DialogTitle>
        <input id="one" />
        <input id="two" />
        <DialogClose>Close</DialogClose>
      </DialogContent>
    </Dialog>
    <input id="outside" />
  </div>
);

export const PopoverFocusYes = () => (
  <div class="grid gap-40">
    <Popover id="focus">
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent data-testid="content" initialFocus={() => true}>
        <input id="one" />
        <input id="two" />
        <button type="button" popovertarget="focus" popovertargetaction="hide">Close</button>
      </PopoverContent>
    </Popover>
    <input id="outside" />
  </div>
);

export const DialogFocusNothing = () => (
  <div>
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent showCloseButton={false} data-testid="content" initialFocus={() => null}>
        <DialogTitle>Title</DialogTitle>
        <input id="one" />
        <input id="two" />
        <DialogClose>Close</DialogClose>
      </DialogContent>
    </Dialog>
    <input id="outside" />
  </div>
);

export const PopoverFocusNothing = () => (
  <div class="grid gap-40">
    <Popover id="focus">
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent data-testid="content" initialFocus={() => null}>
        <input id="one" />
        <input id="two" />
        <button type="button" popovertarget="focus" popovertargetaction="hide">Close</button>
      </PopoverContent>
    </Popover>
    <input id="outside" />
  </div>
);

export const DialogFocusLast = () => (
  <div>
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent showCloseButton={false} data-testid="content" finalFocus={() => document.getElementById("outside")}>
        <DialogTitle>Title</DialogTitle>
        <input id="one" />
        <input id="two" />
        <DialogClose>Close</DialogClose>
      </DialogContent>
    </Dialog>
    <input id="outside" />
  </div>
);

export const PopoverFocusLast = () => (
  <div class="grid gap-40">
    <Popover id="focus">
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent data-testid="content" finalFocus={() => document.getElementById("outside")}>
        <input id="one" />
        <input id="two" />
        <button type="button" popovertarget="focus" popovertargetaction="hide">Close</button>
      </PopoverContent>
    </Popover>
    <input id="outside" />
  </div>
);

export const DialogFocusLastYes = () => (
  <div>
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent showCloseButton={false} data-testid="content" finalFocus={() => true}>
        <DialogTitle>Title</DialogTitle>
        <input id="one" />
        <input id="two" />
        <DialogClose>Close</DialogClose>
      </DialogContent>
    </Dialog>
    <input id="outside" />
  </div>
);

export const PopoverFocusLastYes = () => (
  <div class="grid gap-40">
    <Popover id="focus">
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent data-testid="content" finalFocus={() => true}>
        <input id="one" />
        <input id="two" />
        <button type="button" popovertarget="focus" popovertargetaction="hide">Close</button>
      </PopoverContent>
    </Popover>
    <input id="outside" />
  </div>
);

export const DialogFocusLastNothing = () => (
  <div>
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent showCloseButton={false} data-testid="content" finalFocus={() => null}>
        <DialogTitle>Title</DialogTitle>
        <input id="one" />
        <input id="two" />
        <DialogClose>Close</DialogClose>
      </DialogContent>
    </Dialog>
    <input id="outside" />
  </div>
);

export const PopoverFocusLastNothing = () => (
  <div class="grid gap-40">
    <Popover id="focus">
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent data-testid="content" finalFocus={() => null}>
        <input id="one" />
        <input id="two" />
        <button type="button" popovertarget="focus" popovertargetaction="hide">Close</button>
      </PopoverContent>
    </Popover>
    <input id="outside" />
  </div>
);

export const DialogFocusLastByKey = () => (
  <div>
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent showCloseButton={false} data-testid="content" finalFocus={outsideByKey}>
        <DialogTitle>Title</DialogTitle>
        <input id="one" />
        <input id="two" />
        <DialogClose>Close</DialogClose>
      </DialogContent>
    </Dialog>
    <input id="outside" />
  </div>
);

export const PopoverFocusLastByKey = () => (
  <div class="grid gap-40">
    <Popover id="focus">
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent data-testid="content" finalFocus={outsideByKey}>
        <input id="one" />
        <input id="two" />
        <button type="button" popovertarget="focus" popovertargetaction="hide">Close</button>
      </PopoverContent>
    </Popover>
    <input id="outside" />
  </div>
);

export const DropdownMenuFocusLast = () => (
  <div class="grid gap-40">
    <DropdownMenu>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent data-testid="content" finalFocus={() => document.getElementById("outside")}>
        <DropdownMenuItem>Close</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <input id="outside" />
  </div>
);

export const SelectFocusLast = () => (
  <div class="grid gap-40">
    <Select>
      <SelectTrigger aria-label="Letter"><SelectValue placeholder="Open" /></SelectTrigger>
      <SelectContent data-testid="content" finalFocus={() => document.getElementById("outside")}>
        <SelectItem value="Close">Close</SelectItem>
      </SelectContent>
    </Select>
    <input id="outside" />
  </div>
);

export const DropdownMenuFocusLastYes = () => (
  <div class="grid gap-40">
    <DropdownMenu>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent data-testid="content" finalFocus={() => true}>
        <DropdownMenuItem>Close</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <input id="outside" />
  </div>
);

export const SelectFocusLastYes = () => (
  <div class="grid gap-40">
    <Select>
      <SelectTrigger aria-label="Letter"><SelectValue placeholder="Open" /></SelectTrigger>
      <SelectContent data-testid="content" finalFocus={() => true}>
        <SelectItem value="Close">Close</SelectItem>
      </SelectContent>
    </Select>
    <input id="outside" />
  </div>
);

export const DropdownMenuFocusLastNothing = () => (
  <div class="grid gap-40">
    <DropdownMenu>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent data-testid="content" finalFocus={() => null}>
        <DropdownMenuItem>Close</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <input id="outside" />
  </div>
);

export const SelectFocusLastNothing = () => (
  <div class="grid gap-40">
    <Select>
      <SelectTrigger aria-label="Letter"><SelectValue placeholder="Open" /></SelectTrigger>
      <SelectContent data-testid="content" finalFocus={() => null}>
        <SelectItem value="Close">Close</SelectItem>
      </SelectContent>
    </Select>
    <input id="outside" />
  </div>
);

const starts = (item: string, query: string) => item.toLowerCase().startsWith(query);

export const ComboboxFilter = () => (
  <Combobox items={["alpha", "beta", "alphabet", "alpine", "Kalp"]} filter={starts}>
    <ComboboxInput data-testid="input" />
    <ComboboxContent>
      <ComboboxList>{(item: string) => <ComboboxItem value={item}>{item}</ComboboxItem>}</ComboboxList>
    </ComboboxContent>
  </Combobox>
);

interface Movie {
  id: number;
  english: string;
  romaji: string;
}

const movies: Movie[] = [
  { id: 1, english: "Spirited Away", romaji: "Sen to Chihiro no Kamikakushi" },
  { id: 2, english: "My Neighbor Totoro", romaji: "Tonari no Totoro" },
  { id: 3, english: "Princess Mononoke", romaji: "Mononoke Hime" },
];
const inBoth = (movie: Movie, query: string) => `${movie.english} ${movie.romaji}`.toLowerCase().includes(query.toLowerCase());

export const ComboboxFilterMovies = () => (
  <Combobox items={movies} filter={inBoth} itemToStringLabel={(movie) => movie.english}>
    <ComboboxInput data-testid="input" />
    <ComboboxContent>
      <ComboboxList>{(movie: Movie) => <ComboboxItem value={movie}>{movie.english}</ComboboxItem>}</ComboboxList>
    </ComboboxContent>
  </Combobox>
);

const ends = (value: string, search: string, keywords: string[] = []) => {
  record("filter", value, search, keywords);
  return [value, ...keywords].some((word) => word.endsWith(search)) ? 1 : 0;
};

export const CommandFilter = () => (
  <Command filter={ends}>
    <CommandInput placeholder="Search" />
    <CommandList>
      <CommandItem>ant</CommandItem>
      <CommandItem>anteater</CommandItem>
      <CommandItem keywords={["big cat", "elephant"]}>lion</CommandItem>
    </CommandList>
  </Command>
);

export const MenuTypes = () => (
  <DropdownMenu>
    <DropdownMenuTrigger>Open</DropdownMenuTrigger>
    {/* @ts-expect-error `keepMounted` is no prop of the content */}
    <DropdownMenuContent keepMounted>
      <DropdownMenuItem>One</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);
