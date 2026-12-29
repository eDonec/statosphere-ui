import { Button } from "@statosphere/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@statosphere/ui/collapsible";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@statosphere/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";
import { record } from "../record";

const Refused = ({ focusable = false }: { focusable?: boolean }) => (
  <Button
    disabled
    focusableWhenDisabled={focusable}
    nativeButton={false}
    render={<span />}
    onClick={() => record("event", "click")}
    onMouseDown={() => record("event", "mousedown")}
    onPointerDown={() => record("event", "pointerdown")}
    onKeyDown={() => record("event", "keydown")}
  >
    Save
  </Button>
);

export const Disabled = () => <div><Refused /></div>;

export const FocusableWhenDisabled = () => <div><Refused focusable /></div>;

export const Span = () => (
  <div>
    <Button nativeButton={false} render={<span />} onKeyDown={(event) => record("event", `keydown ${event.key}`)} onKeyUp={(event) => event.preventDefault()} onClick={() => record("event", "click")}>
      Save
    </Button>
  </div>
);

export const Link = () => (
  <div>
    <Button nativeButton={false} render={<a href="#there" />} onClick={() => record("event", "click")}>
      Save
    </Button>
  </div>
);

export const Parts = () => (
  <div>
    <Popover>
      <PopoverTrigger nativeButton={false} render={<div />}>
        Popover
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Popover title</PopoverTitle>
      </PopoverContent>
    </Popover>
    <Dialog>
      <DialogTrigger nativeButton={false} render={<Button nativeButton={false} render={<span />} />}>
        Dialog
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogTitle>Dialog title</DialogTitle>
        <DialogClose nativeButton={false} render={<div />}>
          Leave
        </DialogClose>
      </DialogContent>
    </Dialog>
    <Collapsible render={<section />}>
      <CollapsibleTrigger nativeButton={false} render={<div />}>
        Collapsible
      </CollapsibleTrigger>
      <CollapsibleContent>Panel</CollapsibleContent>
    </Collapsible>
  </div>
);

export const Shared = () => (
  <div class="p-40">
    <Popover>
      <Tooltip>
        <TooltipTrigger delay={0} render={<PopoverTrigger render={<Button variant="outline" />} />}>
          Both
        </TooltipTrigger>
        <TooltipContent data-testid="tip">Tip</TooltipContent>
      </Tooltip>
      <PopoverContent data-testid="content">Content</PopoverContent>
    </Popover>
  </div>
);
