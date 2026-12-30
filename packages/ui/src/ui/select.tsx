import asButton from "../behaviours/as-button.client";
import { type Children, Slot } from "statosphere";
import select from "../behaviours/select.client";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import { type Change, ChoiceStore, flat, type Groups, type Items, isText, jsonOf, keyOf, labelOf, nameIn, namesOf, textOf } from "../lib/listbox";
import { MenuGroup, MenuLabel } from "../lib/menu";
import { colored, MenuColor } from "../lib/menu-color";
import { type Placement, offsets, placed } from "../lib/placement";
import { FocusBy, type FocusWish } from "../lib/focus-by";
import { OffsetBy } from "../lib/offset-by";
import type { Props } from "../lib/props";
import { styled } from "../lib/style";
import type { ButtonPartProps, Render } from "../lib/slot";

interface Root {
  id: string;
  labels: { trigger: string };
  picked: readonly unknown[];
  items: Items<unknown> | undefined;
  label(value: unknown): Children | undefined;
  multiple: boolean;
  modal: boolean;
  plain: boolean;
  begin: boolean;
}

const SelectContext = $context<Root>();
const SelectText = $context<{ key(value: unknown): string; name(value: unknown): string | undefined; same(item: unknown, value: unknown): boolean }>();
const SelectField = $context<{ disabled: boolean; readOnly: boolean; required: boolean }>();

export interface SelectProps<Value, Multiple extends boolean = boolean> {
  id?: string;
  items?: Items<Value> | Groups<Value>;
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
  name: field,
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
  const list = flat(items as Items<unknown> | Groups<unknown> | undefined);
  const label = (one: unknown): Children | undefined => (one !== null && itemToStringLabel ? itemToStringLabel(one as Value) : labelOf(one, list));
  const names = namesOf(list);
  const name = (one: unknown): string | undefined => (one !== null && itemToStringLabel ? itemToStringLabel(one as Value) : nameIn(one, names));
  const same = (item: unknown, one: unknown): boolean => (isItemEqualToValue && item !== null ? isItemEqualToValue(item as Value, one as Value) : key(item) === key(one));
  const root: Root = { id, labels: { trigger: own ?? `${id}-trigger` }, picked, items: list, label, multiple, modal, plain: !highlightItemOnHover, begin };
  const stored = picked.length || multiple ? picked.map((one) => ({ key: key(one), label: textOf(label(one), key(one)), json: jsonOf(one) })) : [{ key: "", label: "", json: "null" }];
  return (
    <SelectContext.Provider value={root}>
      <SelectText.Provider value={{ key, name, same }}>
        <SelectField.Provider value={{ disabled, readOnly, required }}>{children}</SelectField.Provider>
      </SelectText.Provider>
      <ChoiceStore
        id={`${id}-store`}
        first={stored}
        name={field}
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

export type SelectGroupProps = { render?: Render } & Props<"div">;

export function SelectGroup({ class: look, ...props }: SelectGroupProps) {
  return <MenuGroup data-slot="select-group" class={cn("cn-select-group", look)} {...props} />;
}

type Written = any;

export type SelectValueProps = { render?: Render } & Omit<Props<"span">, "children"> & { placeholder?: Children; children?: Children | ((value: Written) => Children) };

export function SelectValue({ class: look, placeholder, children, render, ...props }: SelectValueProps) {
  const root = $use(SelectContext);
  const { picked, items, multiple, label } = root;
  const { key } = $use(SelectText);
  const write = typeof children === "function" ? (children as (value: unknown) => Children) : undefined;
  const none = label(null) ?? placeholder;
  const known: readonly unknown[] = Array.isArray(items) ? items.map((item) => item.value) : Object.keys(items ?? {});
  const drawn = known.map((one) => [key(one), write ? write(one) : label(one)] as const).filter(([, node]) => write || !isText(node));
  const templates = picked.length && !write && none !== undefined && !drawn.some(([one]) => one === "") ? [...drawn, ["", none] as const] : drawn;
  return (
    <>
      <Slot of={render ?? <span />} data-slot="select-value" data-shown={children !== undefined && !write ? "fixed" : ""} {...props} class={cn("cn-select-value", look)}>
        {write
          ? write(multiple ? picked : (picked[0] ?? null))
          : ((children as Children) ?? (picked.length ? picked.map((one, at) => (
              <>
                {at ? ", " : ""}
                {label(one) ?? key(one)}
              </>
            )) : none))}
      </Slot>
      {templates.map(([one, node]) => (
        <template data-for={one}>{node}</template>
      ))}
    </>
  );
}

export type SelectTriggerProps = { render?: Render } & Props<"button"> & { size?: "sm" | "default"; nativeButton?: boolean };

export function SelectTrigger({ class: look, size = "default", nativeButton = true, id: own, style, children, render, type, ...props }: SelectTriggerProps) {
  const { id, labels, picked } = $use(SelectContext);
  const { key } = $use(SelectText);
  const { disabled, readOnly, required } = $use(SelectField);
  labels.trigger = String(own ?? labels.trigger);
  return (
    <Slot
      of={render ?? <button />}
      type={type ?? (nativeButton ? "button" : undefined)}
      role="combobox"
      id={labels.trigger}
      aria-haspopup="listbox"
      aria-expanded="false"
      aria-controls={`${id}-list`}
      aria-readonly={readOnly || undefined}
      aria-required={required || undefined}
      popovertarget={id}
      use={nativeButton ? undefined : asButton}
      disabled={nativeButton && disabled}
      data-slot="select-trigger"
      data-size={size}
      data-placeholder={picked.map(key).join("") ? undefined : ""}
      style={styled({ "--a-open": `--${id}` }, style)}
      aria-disabled={!nativeButton && disabled ? "true" : undefined}
      data-disabled={!nativeButton && disabled ? "" : undefined}
      tabindex={nativeButton ? undefined : disabled ? -1 : 0}
      {...props}
      class={cn(
        "cn-select-trigger flex w-fit items-center justify-between whitespace-nowrap outline-none disabled:cursor-not-allowed disabled:opacity-50 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
        look,
      )}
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
    </Slot>
  );
}

export type SelectContentProps = { render?: Render } & Props<"div"> & Placement & { alignItemWithTrigger?: boolean; finalFocus?: FocusWish };

export function SelectContent({ class: look, side = "bottom", sideOffset, align = "center", alignOffset, alignItemWithTrigger = true, finalFocus, style, children, render, ...props }: SelectContentProps) {
  const { id, labels, multiple, modal, plain, begin } = $use(SelectContext);
  const color = $use(MenuColor);
  return (
    <div class="anchoring">
      <Slot
        of={render ?? <div />}
        id={id}
        popover="auto"
        role="presentation"
        data-slot="select-content"
        data-side={side}
        data-align={align}
        data-modal={modal || undefined}
        style={styled(offsets(`--${id}`, sideOffset ?? 4, alignOffset ?? 0), style)}
        {...props}
        class={colored(
          color,
          placed(side, align),
          "over-trigger outline-none",
          "cn-select-content cn-select-content-logical cn-menu-target cn-menu-translucent isolate z-50 max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto data-[align-trigger=true]:animate-none",
          look,
        )}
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
          use={select.with({ of: id, plain: plain || undefined, begin: begin || undefined, last: typeof finalFocus === "function" ? undefined : finalFocus })}
        >
          {children}
        </div>
        <SelectScrollDownButton />
      </Slot>
      {(typeof sideOffset === "function" || typeof alignOffset === "function") && <OffsetBy id={id} side={typeof sideOffset === "function" ? sideOffset : undefined} align={typeof alignOffset === "function" ? alignOffset : undefined} />}
      {(typeof finalFocus === "function") && <FocusBy id={id} last={typeof finalFocus === "function" ? finalFocus : undefined} />}
    </div>
  );
}

export type SelectLabelProps = { render?: Render } & Props<"div">;

export function SelectLabel({ class: look, ...props }: SelectLabelProps) {
  return <MenuLabel data-slot="select-label" class={cn("cn-select-label", look)} {...props} />;
}

export type SelectItemProps = { render?: Render } & Omit<Props<"div">, "disabled"> & { value?: unknown; label?: string; disabled?: boolean };

export function SelectItem({ class: look, value = null, label: name, disabled = false, children, render, ...props }: SelectItemProps) {
  const { picked } = $use(SelectContext);
  const { key, name: nameFor, same } = $use(SelectText);
  const own = key(value);
  const shown = nameFor(value) ?? own;
  return (
    <Slot
      of={render ?? <div />}
      role="option"
      tabindex={-1}
      data-slot="select-item"
      data-value={own}
      data-json={jsonOf(value)}
      data-label={shown === own ? undefined : shown}
      data-name={name as string | undefined}
      aria-selected={picked.some((one) => same(value, one))}
      {...props}
      class={cn(
        "cn-select-item relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        look,
      )}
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
    </Slot>
  );
}

export type SelectSeparatorProps = { render?: Render } & Props<"div">;

export function SelectSeparator({ class: look, children, render, ...props }: SelectSeparatorProps) {
  return (
    <Slot of={render ?? <div />} role="separator" aria-orientation="horizontal" data-slot="select-separator" {...props} class={cn("cn-select-separator pointer-events-none", look)}>
      {children}
    </Slot>
  );
}

export type SelectScrollButtonProps = { render?: Render } & Props<"div">;

export function SelectScrollUpButton({ class: look, children, render, ...props }: SelectScrollButtonProps) {
  return (
    <Slot of={render ?? <div />} data-slot="select-scroll-up-button" data-scroll="-1" aria-hidden="true" hidden {...props} class={cn("cn-select-scroll-up-button absolute top-0 w-full", look)}>
      <Icon lucide="ChevronUpIcon" tabler="IconChevronUp" hugeicons="ArrowUp01Icon" phosphor="CaretUpIcon" remixicon="RiArrowUpSLine" />
    </Slot>
  );
}

export function SelectScrollDownButton({ class: look, children, render, ...props }: SelectScrollButtonProps) {
  return (
    <Slot of={render ?? <div />} data-slot="select-scroll-down-button" data-scroll="1" aria-hidden="true" hidden {...props} class={cn("cn-select-scroll-down-button absolute bottom-0 w-full", look)}>
      <Icon lucide="ChevronDownIcon" tabler="IconChevronDown" hugeicons="ArrowDown01Icon" phosphor="CaretDownIcon" remixicon="RiArrowDownSLine" />
    </Slot>
  );
}
