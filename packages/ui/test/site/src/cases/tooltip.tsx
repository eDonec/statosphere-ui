import type { Children } from "statosphere";
import { Button } from "@statosphere/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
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
      <Sample name="Outer" trigger={{ render: (props) => <div {...props} style={{ ...(props.style as object), padding: "40px", border: "1px solid" }} /> }}>
        <Sample name="Inner" />
        <Sample name="Quiet" root={{ disabled: true }} />
      </Sample>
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
