import { Slot } from "statosphere";
import refuseClick from "../behaviours/refuse-click.client";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import type { Render } from "../lib/slot";

export type AccordionValue = string | number;

const AccordionRoot = $context<{ name: string | undefined; disabled: boolean; open: AccordionValue[] }>();
const AccordionPart = $context<{ id: string; disabled: boolean }>();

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
      onToggleCapture={(event) => change(event.target as Element, event, true)}
    >
      {value && <Follow id={`${id}-value`} value={value} />}
      <AccordionRoot.Provider value={{ name: multiple ? undefined : id, disabled, open: first }}>{children}</AccordionRoot.Provider>
    </Slot>
  );
}

export type AccordionItemProps = { render?: Render } & Props<"details"> & { disabled?: boolean; onOpenChange?: (open: boolean, event: Event) => void; value?: AccordionValue };

export function AccordionItem({ class: look, children, disabled: own = false, onClick, onToggle, onOpenChange, value: given, render, ...props }: AccordionItemProps) {
  const id = $id();
  const root = $use(AccordionRoot);
  const value = given ?? id;
  const disabled = own || root.disabled;
  let told = $state(root.open.includes(value));
  return (
    <Slot
      of={render ?? <details />}
      name={root.name}
      open={root.open.includes(value)}
      data-slot="accordion-item"
      data-value={JSON.stringify(value)}
      data-disabled={disabled || undefined}
      {...props}
      class={cn("cn-accordion-item", unfold, look)}
      onClick={(event) => {
        onClick?.(event);
        const { currentTarget: item } = event;
        if ((event.target as Element).closest("a,button,summary")?.parentElement === item && !event.defaultPrevented) {
          onOpenChange?.(!item.open, event);
          told = !event.defaultPrevented;
        }
      }}
      onToggle={(event) => {
        onToggle?.(event);
        const { currentTarget: item } = event;
        const asked = new Event("toggle", { cancelable: true });
        if (item.open && !told) onOpenChange?.(true, asked);
        told = false;
        if (asked.defaultPrevented) item.open = false;
      }}
    >
      <AccordionPart.Provider value={{ id, disabled }}>{children}</AccordionPart.Provider>
    </Slot>
  );
}

const unfold =
  "[&::details-content]:grid [&::details-content]:grid-rows-[0fr] [&::details-content]:transition-[grid-template-rows,content-visibility] [&::details-content]:duration-200 [&::details-content]:ease-out [&::details-content]:transition-discrete open:[&::details-content]:grid-rows-[1fr]";
const icon = "cn-accordion-trigger-icon pointer-events-none shrink-0";

export function AccordionTrigger({ class: look, children, disabled: own = false, render, ...props }: Props<"summary"> & { disabled?: boolean; render?: Render }) {
  const { id, disabled: off } = $use(AccordionPart);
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
      <h3 id={`${id}-heading`} data-disabled={disabled || undefined} class="contents">
        {children}
      </h3>
      <Icon
        lucide="ChevronDownIcon"
        tabler="IconChevronDown"
        hugeicons="ArrowDown01Icon"
        phosphor="CaretDownIcon"
        remixicon="RiArrowDownSLine"
        data-slot="accordion-trigger-icon"
        class={cn(icon, "[details[open]>summary>&]:hidden")}
      />
      <Icon
        lucide="ChevronUpIcon"
        tabler="IconChevronUp"
        hugeicons="ArrowUp01Icon"
        phosphor="CaretUpIcon"
        remixicon="RiArrowUpSLine"
        data-slot="accordion-trigger-icon"
        class={cn(icon, "hidden [details[open]>summary>&]:inline")}
      />
    </>
  );
  return disabled ? (
    <Slot of={render ?? <summary />} {...attributes} {...props} use={refuseClick}>
      {content}
    </Slot>
  ) : (
    <Slot of={render ?? <summary />} {...attributes} {...props}>
      {content}
    </Slot>
  );
}

export function AccordionContent({ class: look, children, render, ...props }: Props<"div"> & { render?: Render }) {
  const { id, disabled } = $use(AccordionPart);
  return (
    <Slot of={render ?? <div />} role="region" aria-labelledby={`${id}-heading`} data-slot="accordion-content" data-disabled={disabled || undefined} class="cn-accordion-content min-h-0 overflow-hidden" {...props}>
      <div class={cn("cn-accordion-content-inner [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p]:not-last:mb-4", look)}>{children}</div>
    </Slot>
  );
}
