import { cn } from "../lib/cn";
import { show } from "../lib/collapsible";
import type { Props } from "../lib/props";
import { Box, ButtonPart, type PartProps, type Render } from "../lib/slot";

const CollapsibleRoot = $context<{ id: string; open: boolean; disabled: boolean }>();

export type CollapsibleProps = Props<"div"> & {
  defaultOpen?: boolean;
  disabled?: boolean;
  onOpenChange?: (open: boolean, event: Event) => void;
  open?: boolean | null;
};

export function Collapsible({ open = null, defaultOpen = false, disabled = false, onClick, onOpenChange, children, ...props }: CollapsibleProps) {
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
    <div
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
    </div>
  );
}

export function CollapsibleTrigger({ disabled: own = false, ...props }: PartProps) {
  const { id, open, disabled: off } = $use(CollapsibleRoot);
  const disabled = own || off;
  return (
    <ButtonPart
      attributes={{
        "data-slot": "collapsible-trigger",
        "data-collapsible-trigger": "",
        "data-panel-open": open ? "" : undefined,
        "data-disabled": disabled ? "" : undefined,
        "aria-disabled": disabled || undefined,
        "aria-expanded": open,
        "aria-controls": open ? id : undefined,
      }}
      {...props}
    />
  );
}

export type CollapsibleContentProps = Props<"div"> & { render?: Render; hiddenUntilFound?: boolean };

export function CollapsibleContent({ class: look, hiddenUntilFound = false, render, ...props }: CollapsibleContentProps) {
  const { id, open, disabled } = $use(CollapsibleRoot);
  return (
    <Box
      render={render}
      id={id}
      hidden={open ? undefined : hiddenUntilFound ? "until-found" : true}
      data-slot="collapsible-content"
      data-collapsible-panel
      data-open={open ? "" : undefined}
      data-closed={open ? undefined : ""}
      data-still={open ? "" : undefined}
      data-found={hiddenUntilFound ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      class={cn("data-still:animate-none! data-still:transition-none!", look)}
      {...props}
    />
  );
}
