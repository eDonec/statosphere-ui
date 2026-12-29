import type { Children } from "statosphere";
import type { RenderProps } from "../../../../src/lib/slot";
import { Button } from "@statosphere/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@statosphere/ui/popover";
import { Tooltip, TooltipContent, type TooltipContentProps, type TooltipProps, TooltipProvider, TooltipTrigger, type TooltipTriggerProps } from "@statosphere/ui/tooltip";

function Sample({ name = "Tip", root, trigger, content, children }: { name?: string; root?: TooltipProps; trigger?: TooltipTriggerProps; content?: TooltipContentProps; children?: Children }) {
  return (
    <Tooltip {...root}>
      <TooltipTrigger {...trigger}>
        {name}
        {children}
      </TooltipTrigger>
      <TooltipContent {...content}>{`About ${name}`}</TooltipContent>
    </Tooltip>
  );
}

const Room = ({ children }: { children?: Children }) => <div style="padding: 120px; display: flex; gap: 60px">{children}</div>;

export const Basic = () => (
  <TooltipProvider>
    <Room>
      <Sample />
      <button type="button">Else</button>
    </Room>
  </TooltipProvider>
);
export const Alone = () => (
  <Room>
    <Sample />
  </Room>
);
export const Delays = () => (
  <TooltipProvider delay={400} closeDelay={400}>
    <Room>
      <Sample />
      <Sample name="Fast" trigger={{ delay: 0, closeDelay: 0 }} />
    </Room>
  </TooltipProvider>
);
export const Group = () => (
  <Room>
    <TooltipProvider delay={300}>
      <Sample name="One" />
      <Sample name="Two" />
      <Sample name="Three" />
    </TooltipProvider>
    <TooltipProvider delay={300}>
      <Sample name="Other" />
    </TooltipProvider>
  </Room>
);
export const Options = () => (
  <TooltipProvider>
    <Room>
      <Sample name="Off" root={{ disabled: true, defaultOpen: true }} />
      <Sample name="Idle" trigger={{ disabled: true }} />
      <Sample name="Keep" trigger={{ closeOnClick: false, delay: 200 }} />
      <Sample name="Late" trigger={{ delay: 200 }} />
      <Sample name="Still" root={{ disableHoverablePopup: true }} />
      <Sample name="Track" root={{ trackCursorAxis: "x" }} trigger={{ style: { width: "200px" } }} />
    </Room>
  </TooltipProvider>
);
export const Opened = () => (
  <Room>
    <Sample root={{ defaultOpen: true }} />
  </Room>
);
export const Nested = () => (
  <TooltipProvider>
    <Room>
      <Tooltip>
        <TooltipTrigger render={<Area room="40px" />}>
          Outer
          <Sample name="Inner" />
          <Sample name="Quiet" root={{ disabled: true }} />
        </TooltipTrigger>
        <TooltipContent>About Outer</TooltipContent>
      </Tooltip>
    </Room>
  </TooltipProvider>
);
export const Several = () => (
  <TooltipProvider>
    <Room>
      <Tooltip>
        <TooltipTrigger>One</TooltipTrigger>
        <TooltipTrigger render={<Button variant="outline" />}>Two</TooltipTrigger>
        <TooltipContent>Shared</TooltipContent>
      </Tooltip>
    </Room>
  </TooltipProvider>
);
export const Places = () => (
  <TooltipProvider>
    <Room>
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Sample name={side} content={{ side, sideOffset: 10 }} />
      ))}
      <Sample name="start" content={{ align: "start" }} trigger={{ style: { width: "200px" } }} />
    </Room>
  </TooltipProvider>
);
export const Corner = () => (
  <div style="position: absolute; top: 0; left: 200px">
    <Sample trigger={{ delay: 0 }} />
  </div>
);
export const InDialog = () => (
  <TooltipProvider>
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent>
        <DialogTitle>Dialog</DialogTitle>
        <Sample />
      </DialogContent>
    </Dialog>
  </TooltipProvider>
);

const mark = (id: string) => ({ "data-testid": id, lang: "fr", class: "author", style: { color: "rgb(0, 128, 0)" } });

export const Forwarded = () => (
  <Room>
    <Tooltip id="own">
      <TooltipTrigger {...mark("trigger")} delay={0}>
        Tip
      </TooltipTrigger>
      <TooltipContent {...mark("content")}>Content</TooltipContent>
    </Tooltip>
  </Room>
);

export const Both = () => (
  <Room>
    <Tooltip>
      <Dialog>
        <TooltipTrigger delay={0} render={<DialogTrigger />}>
          Tip
        </TooltipTrigger>
        <DialogContent>
          <DialogTitle>Dialog</DialogTitle>
        </DialogContent>
      </Dialog>
      <TooltipContent>About Tip</TooltipContent>
    </Tooltip>
    <Popover>
      <Tooltip>
        <TooltipTrigger delay={0} render={<PopoverTrigger render={<Button variant="outline" />} />}>
          Pop
        </TooltipTrigger>
        <TooltipContent>About Pop</TooltipContent>
      </Tooltip>
      <PopoverContent>
        <PopoverTitle>Popped</PopoverTitle>
      </PopoverContent>
    </Popover>
  </Room>
);

const Area = ({ room, ...props }: RenderProps & { room: string }) => <div {...props} style={{ ...(props.style as object), padding: room, border: "1px solid" }} />;

export const Deep = () => (
  <div style="padding: 200px">
    <Tooltip>
      <TooltipTrigger delay={200} data-testid="outer" render={<Area room="50px" tabindex={0} />}>
        <Tooltip>
          <TooltipTrigger delay={200} data-testid="middle" render={<Area room="40px" tabindex={0} />}>
            <Tooltip>
              <TooltipTrigger delay={200} data-testid="inner">
                Inner
              </TooltipTrigger>
              <TooltipContent data-testid="inner-tip">Inner tip</TooltipContent>
            </Tooltip>
          </TooltipTrigger>
          <TooltipContent data-testid="middle-tip">Middle tip</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger delay={200} data-testid="sibling">
            Sibling
          </TooltipTrigger>
          <TooltipContent data-testid="sibling-tip">Sibling tip</TooltipContent>
        </Tooltip>
      </TooltipTrigger>
      <TooltipContent data-testid="outer-tip">Outer tip</TooltipContent>
    </Tooltip>
  </div>
);
