import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogTitle, AlertDialogTrigger } from "@statosphere/ui/alert-dialog";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@statosphere/ui/tooltip";
import { record } from "../record";

export const Alert = () => (
  <div>
    <AlertDialogTrigger handle="far" id="trigger">
      Open
    </AlertDialogTrigger>
    <AlertDialogTrigger handle="far">Other</AlertDialogTrigger>
    <AlertDialog handle="far" defaultOpen defaultTriggerId="trigger">
      <AlertDialogContent>
        <AlertDialogTitle>Title</AlertDialogTitle>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>
  </div>
);

export function AlertVetoed() {
  let open = $state(false);
  return (
    <div>
      <AlertDialogTrigger handle="far">Open</AlertDialogTrigger>
      <AlertDialog handle="far" open={open} onOpenChange={(next) => { record("open", next); if (next) open = true; }}>
        <AlertDialogContent>
          <AlertDialogTitle>Title</AlertDialogTitle>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export const Cards = () => (
  <div class="flex gap-60 p-40">
    <button type="button">Before</button>
    <HoverCardTrigger handle="far" href="#" delay={0} closeDelay={0}>
      Quick
    </HoverCardTrigger>
    <HoverCardTrigger handle="far" href="#" delay={600} closeDelay={0}>
      Slow
    </HoverCardTrigger>
    <HoverCard handle="far">
      <HoverCardContent align="start" alignOffset={0} data-testid="content" class="w-32">
        Content
      </HoverCardContent>
    </HoverCard>
  </div>
);

export const Tips = () => (
  <div class="flex gap-60 p-40">
    <button type="button">Before</button>
    <TooltipTrigger handle="far" delay={0} id="one">
      One
    </TooltipTrigger>
    <TooltipTrigger handle="far" disabled>
      Off
    </TooltipTrigger>
    <TooltipTrigger handle="far" delay={0} render={(props) => <button {...props} disabled />}>
      Disabled button
    </TooltipTrigger>
    <Tooltip handle="far">
      <TooltipContent data-testid="content">Content</TooltipContent>
    </Tooltip>
  </div>
);

export const Nested = () => (
  <TooltipProvider delay={100}>
    <div class="p-40">
      <TooltipTrigger handle="far" render={(props) => <div {...props} />}>
        <span>Row</span>
        <Tooltip>
          <TooltipTrigger delay={0}>Inner</TooltipTrigger>
          <TooltipContent data-testid="inner">Inner tooltip</TooltipContent>
        </Tooltip>
      </TooltipTrigger>
      <Tooltip handle="far">
        <TooltipContent data-testid="content">Row tooltip</TooltipContent>
      </Tooltip>
    </div>
  </TooltipProvider>
);
