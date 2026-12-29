import type { Children } from "statosphere";
import select from "../behaviours/select.client";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import { type Change, ChoiceStore, type Items, isText, jsonOf, keyOf, labelOf, textOf } from "../lib/listbox";
import { MenuGroup, MenuLabel } from "../lib/menu";
import { type Placement, offsets, placed } from "../lib/placement";
import type { Props } from "../lib/props";
import { styled } from "../lib/style";

type Data = string | number | boolean | null | { [name: string]: string | number | boolean | null };

interface Root {
  chosen: readonly Data[];
  text(value: unknown): string;
  id: string;
  labels: { trigger: string };
  picked: readonly unknown[];
  items: Items<unknown> | undefined;
  label(value: unknown): Children | undefined;
  key(value: unknown): string;
  same(item: unknown, value: unknown): boolean;
  multiple: boolean;
  modal: boolean;
  plain: boolean;
  begin: boolean;
}

const SelectContext = $context<Root>();
const SelectField = $context<{ disabled: boolean; readOnly: boolean; required: boolean }>();

export interface SelectProps<Value, Multiple extends boolean = boolean> {
  id?: string;
  items?: Items<Value>;
  value?: Value | null | readonly Value[];
  defaultValue?: Value | null | readonly Value[];
  onValueChange?: Change<Multiple extends true ? Value[] : Value | null>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: Change<boolean>;
  onOpenChangeComplete?: (open: boolean) => void;
  multiple?: Multiple;
  modal?: boolean;
  highlightItemOnHover?: boolean;
  itemToStringLabel?: (value: Value) => string;
  itemToStringValue?: (value: Value) => string;
  isItemEqualToValue?: (item: Value, value: Value) => boolean;
  name?: string;
  form?: string;
  autoComplete?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  children?: Children;
}

export function Select<Value, Multiple extends boolean = false>({
  id: own,
  items,
  value,
  defaultValue = null,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  onOpenChangeComplete,
  multiple: many,
  modal = true,
  highlightItemOnHover = true,
  itemToStringLabel,
  itemToStringValue,
  isItemEqualToValue,
  name,
  form,
  autoComplete,
  required = false,
  disabled = false,
  readOnly = false,
  children,
}: SelectProps<Value, Multiple>) {
  const id = $id();
  const multiple: boolean = many ?? false;
  let first = $state(value === undefined ? defaultValue : value);
  let begin = $state(open ?? defaultOpen);
  const picked: readonly unknown[] = multiple ? ((first ?? []) as readonly unknown[]) : first === null ? [] : [first];
  const key = (one: unknown): string => (one !== null && itemToStringValue ? itemToStringValue(one as Value) : keyOf(one));
  const label = (one: unknown): Children | undefined => (one !== null && itemToStringLabel ? itemToStringLabel(one as Value) : labelOf(one, items as Items<unknown> | undefined));
  const same = (item: unknown, one: unknown): boolean => (isItemEqualToValue && item !== null ? isItemEqualToValue(item as Value, one as Value) : key(item) === key(one));
  const names: (readonly [string, string])[] = (Array.isArray(items) ? items.map((item) => [keyOf(item.value), item.label] as const) : Object.entries((items ?? {}) as Record<string, Children>)).filter(([, node]) => isText(node)).map(([one, node]) => [one, String(node)] as const);
  const text = (one: unknown): string => (one !== null && itemToStringLabel ? itemToStringLabel(one as Value) : (names.find(([own]) => own === keyOf(one))?.[1] ?? textOf(labelOf(one, undefined), key(one))));
  const stored = picked.length || multiple ? picked.map((one) => ({ key: key(one), label: textOf(label(one), key(one)), json: jsonOf(one) })) : [{ key: "", label: "", json: "null" }];
  return (
    <SelectContext.Provider value={{ id, labels: { trigger: own ?? `${id}-trigger` }, picked, chosen: picked as readonly Data[], items: items as Items<unknown> | undefined, label, text, key, same, multiple, modal, plain: !highlightItemOnHover, begin }}>
      <SelectField.Provider value={{ disabled, readOnly, required }}>{children}</SelectField.Provider>
      <ChoiceStore
        id={`${id}-store`}
        first={stored}
        name={name}
        form={form}
        autocomplete={autoComplete as "off" | undefined}
        required={required}
        disabled={disabled}
        multiple={multiple}
        value={value === undefined ? null : JSON.stringify(value)}
        open={open}
        onValueChange={onValueChange}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
      />
    </SelectContext.Provider>
  );
}

export type SelectGroupProps = Props<"div">;

export function SelectGroup({ class: look, ...props }: SelectGroupProps) {
  return <MenuGroup data-slot="select-group" class={cn("cn-select-group", look)} {...props} />;
}

type Written = any;

export type SelectValueProps = Omit<Props<"span">, "children"> & { placeholder?: Children; children?: Children | ((value: Written) => Children) };

export function SelectValue({ class: look, placeholder, children, ...props }: SelectValueProps) {
  const root = $use(SelectContext);
  const { picked, items, multiple, label, key } = root;
  const write = typeof children === "function" ? (children as (value: unknown) => Children) : undefined;
  const none = label(null) ?? placeholder;
  const known: readonly unknown[] = Array.isArray(items) ? items.map((item) => item.value) : Object.keys(items ?? {});
  const drawn = known.map((one) => [key(one), write ? write(one) : label(one)] as const).filter(([, node]) => write || !isText(node));
  const templates = picked.length && !write && none !== undefined && !drawn.some(([one]) => one === "") ? [...drawn, ["", none] as const] : drawn;
  return (
    <>
      <span data-slot="select-value" class={cn("cn-select-value", look)} data-shown={children !== undefined && !write ? "fixed" : ""} {...props}>
        {write
          ? write(multiple ? picked : (picked[0] ?? null))
          : ((children as Children) ?? (picked.length ? picked.map((one, at) => (
              <>
                {at ? ", " : ""}
                {label(one) ?? key(one)}
              </>
            )) : none))}
      </span>
      {templates.map(([one, node]) => (
        <template data-for={one}>{node}</template>
      ))}
    </>
  );
}

export type SelectTriggerProps = Props<"button"> & { size?: "sm" | "default" };

export function SelectTrigger({ class: look, size = "default", id: own, style, children, ...props }: SelectTriggerProps) {
  const { id, labels, picked, key } = $use(SelectContext);
  const { disabled, readOnly, required } = $use(SelectField);
  labels.trigger = String(own ?? labels.trigger);
  return (
    <button
      type="button"
      role="combobox"
      id={labels.trigger}
      aria-haspopup="listbox"
      aria-expanded="false"
      aria-controls={`${id}-list`}
      aria-readonly={readOnly || undefined}
      aria-required={required || undefined}
      popovertarget={id}
      disabled={disabled}
      data-slot="select-trigger"
      data-size={size}
      data-placeholder={picked.map(key).join("") ? undefined : ""}
      class={cn(
        "cn-select-trigger flex w-fit items-center justify-between whitespace-nowrap outline-none disabled:cursor-not-allowed disabled:opacity-50 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
        look,
      )}
      style={styled({ "anchor-name": `--${id}` }, style)}
      {...props}
    >
      {children}
      <Icon
        lucide="ChevronDownIcon"
        tabler="IconSelector"
        hugeicons="UnfoldMoreIcon"
        phosphor="CaretDownIcon"
        remixicon="RiArrowDownSLine"
        class="cn-select-trigger-icon pointer-events-none"
      />
    </button>
  );
}

export type SelectContentProps = Props<"div"> & Placement & { alignItemWithTrigger?: boolean };

export function SelectContent({ class: look, side = "bottom", sideOffset = 4, align = "center", alignOffset = 0, alignItemWithTrigger = true, style, children, ...props }: SelectContentProps) {
  const { id, labels, multiple, modal, plain, begin } = $use(SelectContext);
  return (
    <div class="anchoring">
      <div
        id={id}
        popover="auto"
        role="presentation"
        data-slot="select-content"
        data-side={side}
        data-align={align}
        data-modal={modal || undefined}
        class={cn(
          placed(side, align),
          "over-trigger outline-none",
          "cn-select-content cn-select-content-logical cn-menu-target cn-menu-translucent isolate z-50 max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto data-[align-trigger=true]:animate-none",
          look,
        )}
        style={styled(offsets(`--${id}`, sideOffset, alignOffset), style)}
        {...props}
        data-align-trigger={alignItemWithTrigger ? "true" : "false"}
      >
        <SelectScrollUpButton />
        <div
          role="listbox"
          id={`${id}-list`}
          tabindex={-1}
          aria-labelledby={labels.trigger}
          aria-multiselectable={multiple || undefined}
          class="outline-none"
          use={select.with({ of: id, plain: plain || undefined, begin: begin || undefined })}
        >
          {children}
        </div>
        <SelectScrollDownButton />
      </div>
    </div>
  );
}

export type SelectLabelProps = Props<"div">;

export function SelectLabel({ class: look, ...props }: SelectLabelProps) {
  return <MenuLabel data-slot="select-label" class={cn("cn-select-label", look)} {...props} />;
}

export type SelectItemProps = Omit<Props<"div">, "disabled"> & { value?: Data; label?: string; disabled?: boolean };

export function SelectItem({ class: look, value = null, label: name, disabled = false, children, ...props }: SelectItemProps) {
  const { chosen, key, same, text } = $use(SelectContext);
  const own = key(value);
  const shown = text(value);
  return (
    <div
      role="option"
      tabindex={-1}
      data-slot="select-item"
      data-value={own}
      data-json={jsonOf(value)}
      data-label={shown}
      data-name={name as string | undefined}
      aria-selected={chosen.some((one) => same(value, one))}
      class={cn(
        "cn-select-item relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        look,
      )}
      {...props}
      aria-disabled={disabled || undefined}
    >
      <div class="cn-select-item-text shrink-0 whitespace-nowrap">{children}</div>
      <span class="cn-select-item-indicator not-in-aria-selected:hidden" aria-hidden="true">
        <Icon
          lucide="CheckIcon"
          tabler="IconCheck"
          hugeicons="Tick02Icon"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
          class="cn-select-item-indicator-icon pointer-events-none"
        />
      </span>
    </div>
  );
}

export type SelectSeparatorProps = Props<"div">;

export function SelectSeparator({ class: look, ...props }: SelectSeparatorProps) {
  return <div role="separator" aria-orientation="horizontal" data-slot="select-separator" class={cn("cn-select-separator pointer-events-none", look)} {...props} />;
}

export type SelectScrollButtonProps = Props<"div">;

export function SelectScrollUpButton({ class: look, ...props }: SelectScrollButtonProps) {
  return (
    <div data-slot="select-scroll-up-button" data-scroll="-1" aria-hidden="true" hidden class={cn("cn-select-scroll-up-button absolute top-0 w-full", look)} {...props}>
      <Icon lucide="ChevronUpIcon" tabler="IconChevronUp" hugeicons="ArrowUp01Icon" phosphor="CaretUpIcon" remixicon="RiArrowUpSLine" />
    </div>
  );
}

export function SelectScrollDownButton({ class: look, ...props }: SelectScrollButtonProps) {
  return (
    <div data-slot="select-scroll-down-button" data-scroll="1" aria-hidden="true" hidden class={cn("cn-select-scroll-down-button absolute bottom-0 w-full", look)} {...props}>
      <Icon lucide="ChevronDownIcon" tabler="IconChevronDown" hugeicons="ArrowDown01Icon" phosphor="CaretDownIcon" remixicon="RiArrowDownSLine" />
    </div>
  );
}
