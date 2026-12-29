import type { Children } from "statosphere";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { Button, type ButtonProps } from "./button";

const Root = $context<string>();

export function AlertDialog({ children }: { children?: Children }) {
  const id = $id();
  return <Root.Provider value={id}>{children}</Root.Provider>;
}

export function AlertDialogTrigger(props: ButtonProps) {
  const id = $use(Root);
  return <Button data-slot="alert-dialog-trigger" commandfor={id} command="show-modal" {...props} />;
}

export function AlertDialogContent({ class: look, size = "default", ...props }: Props<"dialog"> & { size?: "default" | "sm" }) {
  const id = $use(Root);
  return (
    <dialog
      id={id}
      role="alertdialog"
      data-slot="alert-dialog-content"
      data-size={size}
      class={cn("cn-alert-dialog-content group/alert-dialog-content fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 outline-none open:grid", look)}
      {...props}
    />
  );
}

export function AlertDialogTitle({ class: look, ...props }: Props<"h2">) {
  return <h2 data-slot="alert-dialog-title" class={cn("cn-alert-dialog-title cn-font-heading", look)} {...props} />;
}

export function AlertDialogCancel({ class: look, variant = "outline", ...props }: ButtonProps) {
  const id = $use(Root);
  return <Button data-slot="alert-dialog-cancel" commandfor={id} command="close" variant={variant} class={cn("cn-alert-dialog-cancel", look)} {...props} />;
}
