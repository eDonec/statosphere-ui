import { Slot } from "statosphere";
import opens from "../behaviours/accordion-trigger.client";
import asButton from "../behaviours/as-button.client";
import refuseClick from "../behaviours/refuse-click.client";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import type { Render } from "../lib/slot";

export type AccordionValue = string | number;

const AccordionRoot = $context<{ name: string | undefined; disabled: boolean; open: AccordionValue[] }>();
const AccordionPart = $context<{ id: string; disabled: boolean; open: boolean }>();

function Follow({ id, value }: { id: string; value: AccordionValue[] }) {
  $effect(() => {
    const root = document.getElementById(id)!.parentElement!;
    for (const item of root.querySelectorAll<HTMLDetailsElement>("details[data-value]")) {
      const open = value.includes(JSON.parse(item.dataset.value!));
      if (item.closest("[data-accordion]") !== root || item.open === open) continue;
      if (open) item.addEventListener("toggle", (event) => event.stopImmediatePropagation(), { capture: true, once: true });
      item.open = open;
    }
  });
  return <span hidden id={id} />;
}

const rest = async (item: HTMLDetailsElement) => {
  const running = () => item.lastElementChild!.getAnimations().filter(({ playState }) => playState !== "finished");
  if (item.open) await Promise.allSettled(running().map(({ finished }) => finished));
  item.toggleAttribute("data-still", item.open && !running().length);
};

export type AccordionProps = { render?: Render } & Props<"div"> & {
  value?: AccordionValue[];
  defaultValue?: AccordionValue[];
  disabled?: boolean;
  multiple?: boolean;
  onValueChange?: (value: AccordionValue[], event: Event) => void;
};

export function Accordion({ class: look, value, defaultValue = [], disabled = false, multiple = false, onClick, onValueChange, children, render, ...props }: AccordionProps) {
  const id = $id();
  let first = $state(value ?? defaultValue);
  let own = $state(defaultValue);
  const open = $derived(value ?? own);
  const change = (item: Element | null | undefined, event: Event, found: boolean) => {
    if (!(item instanceof HTMLDetailsElement) || !item.dataset.value || item.closest("[data-accordion]") !== event.currentTarget) return;
    const its: AccordionValue = JSON.parse(item.dataset.value);
    if (found && (!item.open || open.includes(its))) return;
    const asked = found ? new Event("toggle", { cancelable: true }) : event;
    const others = multiple ? open.filter((each) => each !== its) : [];
    const next = found || !item.open ? [...others, its] : others;
    onValueChange?.(next, asked);
    if (value) asked.preventDefault();
    if (!asked.defaultPrevented) own = next;
    else if (found) item.open = open.includes(its);
  };
  return (
    <Slot
      of={render ?? <div />}
      data-slot="accordion"
      data-accordion
      data-disabled={disabled || undefined}
      {...props}
      class={cn("cn-accordion flex w-full flex-col", look)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) change((event.target as Element).closest("a,button,summary")?.parentElement, event, false);
      }}
      onToggleCapture={(event) => {
        const item = event.target as HTMLDetailsElement;
        if (item.matches("details[data-value]")) rest(item);
        change(item, event, true);
      }}
    >
      {value && <Follow id={`${id}-value`} value={value} />}
      <AccordionRoot.Provider value={{ name: multiple ? undefined : id, disabled, open: first }}>{children}</AccordionRoot.Provider>
    </Slot>
  );
}

export type AccordionItemProps = { render?: Render } & Props<"details"> & { disabled?: boolean; onOpenChange?: (open: boolean, event: Event) => void; value?: AccordionValue };

export function AccordionItem({ render, class: look, children, onClick, onToggle, onOpenChange, value, disabled = false, ...props }: AccordionItemProps) {
  const root = $use(AccordionRoot);
  return render ? (
    <Slot
      of={render}
      data-slot="accordion-item"
      data-disabled={disabled || root.disabled || undefined}
      data-open={value !== undefined && root.open.includes(value) ? "" : undefined}
      {...props}
      class={cn("cn-accordion-item", look)}
      onToggleCapture={(event) => {
        const item = event.target as HTMLDetailsElement;
        if (item.parentElement === event.currentTarget) event.currentTarget.toggleAttribute("data-open", item.open);
      }}
    >
      <Disclosure value={value} disabled={disabled} onClick={onClick} onToggle={onToggle} onOpenChange={onOpenChange}>
        {children}
      </Disclosure>
    </Slot>
  ) : (
    <Disclosure data-slot="accordion-item" {...props} class={cn("cn-accordion-item", look)} value={value} disabled={disabled} onClick={onClick} onToggle={onToggle} onOpenChange={onOpenChange}>
      {children}
    </Disclosure>
  );
}

function Disclosure({ class: look, children, disabled: own = false, onClick, onToggle, onOpenChange, value: given, ...props }: Omit<AccordionItemProps, "render">) {
  const id = $id();
  const root = $use(AccordionRoot);
  const value = given ?? id;
  const disabled = own || root.disabled;
  const item = $ref<HTMLDetailsElement>();
  let told = $state(false);
  $effect(() => {
    told = item.open;
  });
  return (
    <details
      ref={item}
      name={root.name}
      open={root.open.includes(value)}
      data-still={root.open.includes(value) || undefined}
      data-value={JSON.stringify(value)}
      data-disabled={disabled || undefined}
      {...props}
      class={cn(unfold, look)}
      onClick={(event) => {
        onClick?.(event);
        if ((event.target as Element).closest("a,button,summary")?.parentElement === item && !event.defaultPrevented) {
          onOpenChange?.(!item.open, event);
          told = !event.defaultPrevented;
        }
      }}
      onToggle={(event) => {
        onToggle?.(event);
        const asked = new Event("toggle", { cancelable: true });
        if (item.open && !told) onOpenChange?.(true, asked);
        told = false;
        if (asked.defaultPrevented) item.open = false;
      }}
    >
      <AccordionPart.Provider value={{ id, disabled, open: root.open.includes(value) }}>{children}</AccordionPart.Provider>
    </details>
  );
}

const unfold =
  "[&::details-content]:grid [&::details-content]:grid-rows-[0fr] [&::details-content]:transition-[grid-template-rows,content-visibility] [&::details-content]:duration-200 [&::details-content]:ease-out [&::details-content]:transition-discrete open:[&::details-content]:grid-rows-[1fr]";
const icon = "cn-accordion-trigger-icon pointer-events-none shrink-0";

export type AccordionTriggerProps = Props<"summary"> & { disabled?: boolean; nativeButton?: boolean; render?: Render };

export function AccordionTrigger({ class: look, children, disabled: own = false, nativeButton = true, render, ...props }: AccordionTriggerProps) {
  const { id, disabled: off, open } = $use(AccordionPart);
  const disabled = own || off;
  const attributes = {
    "data-slot": "accordion-trigger",
    "aria-disabled": disabled || undefined,
    "data-disabled": disabled || undefined,
    class: cn(
      "cn-accordion-trigger group/accordion-trigger relative flex flex-1 cursor-default items-start justify-between border border-transparent transition-all outline-none aria-disabled:pointer-events-none aria-disabled:opacity-50 [&::-webkit-details-marker]:hidden",
      look,
    ),
  } as const;
  const content = (
    <>
      {render ? (
        children
      ) : (
        <h3 id={`${id}-heading`} data-disabled={disabled || undefined} class="contents">
          {children}
        </h3>
      )}
      <Icon
        lucide="ChevronDownIcon"
        tabler="IconChevronDown"
        hugeicons="ArrowDown01Icon"
        phosphor="CaretDownIcon"
        remixicon="RiArrowDownSLine"
        data-slot="accordion-trigger-icon"
        class={cn(icon, "[details[open]>summary_&]:hidden")}
      />
      <Icon
        lucide="ChevronUpIcon"
        tabler="IconChevronUp"
        hugeicons="ArrowUp01Icon"
        phosphor="CaretUpIcon"
        remixicon="RiArrowUpSLine"
        data-slot="accordion-trigger-icon"
        class={cn(icon, "hidden [details[open]>summary_&]:inline")}
      />
    </>
  );
  if (render) {
    return (
      <summary tabindex={-1} role="group" class="list-none outline-none [&::-webkit-details-marker]:hidden" use={opens}>
        <h3 id={`${id}-heading`} class="flex">
          <Slot
            of={render}
            type={nativeButton ? "button" : undefined}
            role={nativeButton ? undefined : "button"}
            tabindex={nativeButton ? undefined : 0}
            use={nativeButton ? undefined : asButton}
            aria-expanded={open}
            data-panel-open={open ? "" : undefined}
            data-slot={attributes["data-slot"]}
            aria-disabled={attributes["aria-disabled"]}
            data-disabled={attributes["data-disabled"]}
            class={attributes.class}
            {...props}
          >
            {content}
          </Slot>
        </h3>
      </summary>
    );
  }
  return disabled ? (
    <summary {...attributes} {...props} use={refuseClick}>
      {content}
    </summary>
  ) : (
    <summary {...attributes} {...props}>
      {content}
    </summary>
  );
}

export function AccordionContent({ class: look, children, render, ...props }: Props<"div"> & { render?: Render }) {
  const { id, disabled } = $use(AccordionPart);
  return (
    <Slot of={render ?? <div />} role="region" aria-labelledby={`${id}-heading`} data-slot="accordion-content" data-disabled={disabled || undefined} class="cn-accordion-content min-h-0 overflow-hidden [details[data-still]>&]:animate-none!" {...props}>
      <div class={cn("cn-accordion-content-inner [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p]:not-last:mb-4", look)}>{children}</div>
    </Slot>
  );
}
