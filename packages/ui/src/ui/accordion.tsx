import refuseClick from "../behaviours/refuse-click.client";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";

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

export type AccordionProps = Props<"div"> & {
  value?: AccordionValue[];
  defaultValue?: AccordionValue[];
  disabled?: boolean;
  multiple?: boolean;
  onValueChange?: (value: AccordionValue[], event: Event) => void;
};

export function Accordion({ class: look, value, defaultValue = [], disabled = false, multiple = false, onClick, onValueChange, children, ...props }: AccordionProps) {
  const id = $id();
  let first = $state(value ?? defaultValue);
  let own = $state(defaultValue);
  const open = $derived(value ?? own);
  const change = (item: HTMLDetailsElement, opens: boolean, event: Event) => {
    const its: AccordionValue = JSON.parse(item.dataset.value!);
    const others = multiple ? open.filter((each) => each !== its) : [];
    const next = opens ? [...others, its] : others;
    onValueChange?.(next, event);
    if (value) event.preventDefault();
    if (!event.defaultPrevented) own = next;
  };
  return (
    <div
      data-slot="accordion"
      data-accordion
      data-disabled={disabled || undefined}
      class={cn("cn-accordion flex w-full flex-col", look)}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        const item = (event.target as Element).closest("a,button,summary")?.parentElement;
        if (item instanceof HTMLDetailsElement && !event.defaultPrevented && item.dataset.value && item.closest("[data-accordion]") === event.currentTarget) change(item, !item.open, event);
      }}
      onToggleCapture={(event) => {
        const item = event.target;
        if (!(item instanceof HTMLDetailsElement) || !item.open || !item.dataset.value || item.closest("[data-accordion]") !== event.currentTarget || open.includes(JSON.parse(item.dataset.value))) return;
        const asked = new Event("toggle", { cancelable: true });
        change(item, true, asked);
        if (asked.defaultPrevented && !open.includes(JSON.parse(item.dataset.value))) item.open = false;
      }}
    >
      {value && <Follow id={`${id}-value`} value={value} />}
      <AccordionRoot.Provider value={{ name: multiple ? undefined : id, disabled, open: first }}>{children}</AccordionRoot.Provider>
    </div>
  );
}

export type AccordionItemProps = Props<"details"> & { disabled?: boolean; onOpenChange?: (open: boolean, event: Event) => void; value?: AccordionValue };

export function AccordionItem({ class: look, children, disabled: own = false, onClick, onToggle, onOpenChange, value: given, ...props }: AccordionItemProps) {
  const id = $id();
  const root = $use(AccordionRoot);
  const value = given ?? id;
  const disabled = own || root.disabled;
  let told = $state(root.open.includes(value));
  return (
    <details
      name={root.name}
      open={root.open.includes(value)}
      data-slot="accordion-item"
      data-value={JSON.stringify(value)}
      data-disabled={disabled || undefined}
      class={cn("cn-accordion-item", unfold, look)}
      {...props}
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
    </details>
  );
}

const unfold =
  "[&::details-content]:grid [&::details-content]:grid-rows-[0fr] [&::details-content]:transition-[grid-template-rows,content-visibility] [&::details-content]:duration-200 [&::details-content]:ease-out [&::details-content]:transition-discrete open:[&::details-content]:grid-rows-[1fr]";
const icon = "cn-accordion-trigger-icon pointer-events-none shrink-0";

export function AccordionTrigger({ class: look, children, disabled: own = false, ...props }: Props<"summary"> & { disabled?: boolean }) {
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
    <summary {...attributes} {...props} use={refuseClick}>
      {content}
    </summary>
  ) : (
    <summary {...attributes} {...props}>
      {content}
    </summary>
  );
}

export function AccordionContent({ class: look, children, ...props }: Props<"div">) {
  const { id, disabled } = $use(AccordionPart);
  return (
    <div role="region" aria-labelledby={`${id}-heading`} data-slot="accordion-content" data-disabled={disabled || undefined} class="cn-accordion-content min-h-0 overflow-hidden" {...props}>
      <div class={cn("cn-accordion-content-inner [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4", look)}>{children}</div>
    </div>
  );
}
