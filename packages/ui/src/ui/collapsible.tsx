import { Slot } from "statosphere";
import asButton from "../behaviours/as-button.client";
import { cn } from "../lib/cn";
import { show } from "../lib/collapsible";
import type { Props } from "../lib/props";
import type { ButtonPartProps, Render } from "../lib/slot";

const CollapsibleRoot = $context<{ id: string; open: boolean; disabled: boolean }>();

export type CollapsibleProps = Props<"div"> & {
  render?: Render;
  defaultOpen?: boolean;
  disabled?: boolean;
  onOpenChange?: (open: boolean, event: Event) => void;
  open?: boolean | null;
};

export function Collapsible({ open = null, defaultOpen = false, disabled = false, onClick, onOpenChange, render, children, ...props }: CollapsibleProps) {
  const id = $id();
  let first = $state(open ?? defaultOpen);
  let own = $state(defaultOpen);
  const shown = $derived(open ?? own);
  let found = $state(false);
  const root = $ref<HTMLDivElement>();
  const ask = (next: boolean, event: Event) => {
    onOpenChange?.(next, event);
    if (!event.defaultPrevented) own = next;
  };
  $effect(() => {
    show(root, shown, found);
    found = false;
  });
  $effect(() => {
    const match = (event: Event) => {
      const panel = event.target as HTMLElement;
      if (panel.closest("[data-collapsible]") !== root) return;
      const asked = new Event("beforematch", { cancelable: true });
      found = true;
      ask(true, asked);
      if (!asked.defaultPrevented) return;
      found = false;
      setTimeout(() => shown || panel.setAttribute("hidden", "until-found"));
    };
    root.addEventListener("beforematch", match);
    return () => root.removeEventListener("beforematch", match);
  });
  return (
    <Slot
      of={render ?? <div />}
      ref={root}
      data-slot="collapsible"
      data-collapsible
      data-disabled={disabled || undefined}
      {...props}
      data-state={shown ? "open" : "closed"}
      onClick={(event) => {
        onClick?.(event);
        const trigger = (event.target as Element).closest("[data-collapsible-trigger]");
        if (trigger && trigger.ariaDisabled !== "true" && !event.defaultPrevented && trigger.closest("[data-collapsible]") === root) ask(!shown, event);
      }}
    >
      <CollapsibleRoot.Provider value={{ id, open: first, disabled }}>{children}</CollapsibleRoot.Provider>
    </Slot>
  );
}

export function CollapsibleTrigger({ disabled: own = false, nativeButton = true, render, children, type, ...props }: ButtonPartProps) {
  const { id, open, disabled: off } = $use(CollapsibleRoot);
  const disabled = own || off;
  return (
    <Slot
      of={render ?? <button />}
      type={type ?? (nativeButton ? "button" : undefined)}
      data-slot="collapsible-trigger"
      data-collapsible-trigger=""
      data-panel-open={open ? "" : undefined}
      role={nativeButton ? undefined : "button"}
      use={nativeButton ? undefined : asButton}
      aria-expanded={open}
      aria-controls={open ? id : undefined}
      aria-disabled={disabled || undefined}
      data-disabled={disabled ? "" : undefined}
      tabindex={nativeButton ? undefined : disabled ? -1 : 0}
      {...props}
    >
      {children}
    </Slot>
  );
}

export type CollapsibleContentProps = { render?: Render } & Props<"div"> & { hiddenUntilFound?: boolean };

export function CollapsibleContent({ class: look, hiddenUntilFound = false, children, render, ...props }: CollapsibleContentProps) {
  const { id, open, disabled } = $use(CollapsibleRoot);
  return (
    <Slot
      of={render ?? <div />}
      id={id}
      hidden={open ? undefined : hiddenUntilFound ? "until-found" : true}
      data-slot="collapsible-content"
      data-collapsible-panel
      data-open={open ? "" : undefined}
      data-closed={open ? undefined : ""}
      data-still={open ? "" : undefined}
      data-found={hiddenUntilFound ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      {...props}
      class={cn("data-still:animate-none! data-still:transition-none!", look)}
    >
      {children}
    </Slot>
  );
}
