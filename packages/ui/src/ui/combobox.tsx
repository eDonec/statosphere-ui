import asButton from "../behaviours/as-button.client";
import { type Children, Slot } from "statosphere";
import combobox, { type ComboboxOptions } from "../behaviours/combobox.client";
import noText from "../behaviours/no-text.client";
import shield from "../behaviours/shield.client";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import { type Change, ChoiceStore, jsonOf, labelOf, listed, type Stored, type StoreProps } from "../lib/listbox";
import { inNewRow, Late } from "../lib/late";
import { NameValues } from "../lib/name-by";
import { isText, keyOf, wordsOf } from "../lib/value";
import { MenuGroup, MenuLabel } from "../lib/menu";
import { colored, MenuColor } from "../lib/menu-color";
import { type Placement, offsets, placed } from "../lib/placement";
import { FilterItems, type ItemFilter } from "../lib/filter-by";
import { OffsetBy } from "../lib/offset-by";
import type { Props } from "../lib/props";
import { Button } from "./button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group";
import { styled } from "../lib/style";
import type { ButtonPartProps, Render } from "../lib/slot";

interface Group<Value> {
  items: readonly Value[];
}

interface Root {
  id: string;
  parts: { control: string; field: boolean; outside: boolean; chips: boolean };
  items: readonly unknown[];
  picked: readonly unknown[];
  text: string;
  multiple: boolean;
  modal: boolean;
  begin: boolean;
  options: ComboboxOptions;
  stored: Stored;
}

const ComboboxContext = $context<Root>();

const ComboboxText = $context<{ key(value: unknown): string; label(value: unknown): string; same(item: unknown, value: unknown): boolean }>();

const ComboboxNodes = $context<readonly { key: string; label: string; item: unknown }[]>([]);

interface Field {
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
}

const ComboboxField = $context<Field>();
const Inside = $context(false);
const Collection = $context<readonly unknown[]>([]);
const Turn = $context<{ keys: readonly string[]; next: number } | null>(null);

export interface ComboboxProps<Value, Multiple extends boolean = boolean> {
  id?: string;
  inline?: boolean;
  items?: readonly Value[] | readonly Group<Value>[];
  value?: Value | null | readonly Value[];
  defaultValue?: Value | null | readonly Value[];
  onValueChange?: Change<Multiple extends true ? Value[] : Value | null>;
  inputValue?: string;
  defaultInputValue?: string;
  onInputValueChange?: Change<string>;
  onItemHighlighted?: Change<Value | null>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: Change<boolean>;
  onOpenChangeComplete?: (open: boolean) => void;
  multiple?: Multiple;
  modal?: boolean;
  autoHighlight?: boolean | "always";
  highlightItemOnHover?: boolean;
  loopFocus?: boolean;
  openOnInputClick?: boolean;
  filter?: ItemFilter<Value> | null;
  limit?: number;
  locale?: string;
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

const isGroup = (item: unknown): item is Group<unknown> => !!item && typeof item === "object" && "items" in item;

export function Combobox<Value, Multiple extends boolean = false>({
  id: own,
  inline = false,
  items = [],
  value,
  defaultValue = null,
  onValueChange,
  inputValue,
  defaultInputValue,
  onInputValueChange,
  onItemHighlighted,
  open,
  defaultOpen = false,
  onOpenChange,
  onOpenChangeComplete,
  multiple: many,
  modal = false,
  autoHighlight = false,
  highlightItemOnHover = true,
  loopFocus = true,
  openOnInputClick = true,
  filter,
  limit = -1,
  locale,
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
}: ComboboxProps<Value, Multiple>) {
  const id = $id();
  const multiple: boolean = many ?? false;
  let picked = $state(listed(value === undefined ? defaultValue : value, multiple));
  let typed = $state(inputValue ?? defaultInputValue);
  let begin = $state(open ?? defaultOpen);
  const key = (one: unknown): string => (one !== null && itemToStringValue ? itemToStringValue(one as Value) : keyOf(one));
  const label = (one: unknown): string => (one === null ? "" : itemToStringLabel ? itemToStringLabel(one as Value) : wordsOf(one));
  const same = (item: unknown, one: unknown): boolean => (isItemEqualToValue && item !== null ? isItemEqualToValue(item as Value, one as Value) : key(item) === key(one));
  const nodes = (items as readonly unknown[]).flatMap((item) => (isGroup(item) ? item.items : [item])).map((one) => ({ key: key(one), label: label(one), item: one }));
  const options: ComboboxOptions = {
    plain: !highlightItemOnHover || undefined,
    auto: autoHighlight || undefined,
    still: !loopFocus || undefined,
    quiet: !openOnInputClick || undefined,
    whole: filter === null || undefined,
    inline: inline || undefined,
    locale,
    of: id,
  };
  return (
    <ComboboxContext.Provider
      value={{
        id,
        parts: { control: own ?? `${id}-input`, field: false, outside: false, chips: false },
        items,
        picked,
        text: typed ?? (multiple || !picked.length ? "" : label(picked[0])),
        multiple,
        modal,
        begin,
        options,
        stored: picked.length || multiple ? picked.map((one) => ({ key: key(one), label: label(one), json: jsonOf(one) })) : [{ key: "", label: "", json: "null" }],
      }}
    >
      <ComboboxText.Provider value={{ key: (one) => key(one), label: (one) => label(one), same: (item, one) => same(item, one) }}>
        <ComboboxNodes.Provider value={nodes}>
        <ComboboxField.Provider value={{ disabled, readOnly, required }}>
          {children}
          {inline && <Keys />}
        </ComboboxField.Provider>
        </ComboboxNodes.Provider>
      </ComboboxText.Provider>
      <Store
        id={`${id}-store`}
        name={name}
        form={form}
        autocomplete={autoComplete as "off" | undefined}
        required={required}
        disabled={disabled}
        multiple={multiple}
        value={value === undefined ? null : JSON.stringify(value)}
        open={open}
        input={inputValue}
        onValueChange={onValueChange}
        limit={limit < 0 || !items.length ? undefined : limit}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
        onInputValueChange={onInputValueChange}
        onItemHighlighted={onItemHighlighted}
      />
      {(itemToStringLabel || itemToStringValue) && <NameValues id={`${id}-store`} toLabel={itemToStringLabel as ((value: unknown) => string) | undefined} toKey={itemToStringValue as ((value: unknown) => string) | undefined} />}
      {filter && <FilterItems id={`${id}-store`} filter={filter as ItemFilter<unknown>} itemToString={itemToStringLabel as ((item: unknown) => string) | undefined} />}
    </ComboboxContext.Provider>
  );
}

function Store(props: Omit<StoreProps, "first">) {
  const { stored } = $use(ComboboxContext);
  return <ChoiceStore first={stored} {...props} />;
}

export interface ComboboxValueProps {
  placeholder?: Children;
  children?: Children | ((value: Item) => Children);
}

const nodeOf = (one: unknown): Children | undefined => {
  const node = labelOf(one, undefined) ?? undefined;
  return isText(node) ? undefined : node;
};

export function ComboboxValue({ placeholder, children }: ComboboxValueProps) {
  const { multiple, parts } = $use(ComboboxContext);
  const nodes = $use(ComboboxNodes);
  const write = typeof children === "function" ? (children as (value: unknown) => Children) : undefined;
  if (parts.chips && write)
    return (
      <Drawn>
        {(picked, stored) => (
          <>
            <Turn.Provider value={{ keys: stored.map((one) => one.key), next: 0 }}>{write(picked)}</Turn.Provider>
            <template data-chips>
              <Turn.Provider value={{ keys: nodes.map((one) => one.key).filter((one) => !stored.some((other) => other.key === one)), next: 0 }}>
                {write(nodes.filter((one) => !stored.some((other) => other.key === one.key)).map((one) => one.item))}
              </Turn.Provider>
            </template>
          </>
        )}
      </Drawn>
    );
  const nothing = nodes.find((one) => one.key === "" && one.label);
  const none = nothing ? (nodeOf(nothing.item) ?? nothing.label) : placeholder;
  const drawn = nodes.flatMap((one) => (one.key === "" || nodeOf(one.item) === undefined ? [] : [[one.key, nodeOf(one.item)] as const]));
  return (
    <>
      {children !== undefined && !write ? (
        <span data-slot="combobox-value" class="contents">{children as Children}</span>
      ) : write ? (
        <Shown none="">{(picked) => <>{write(multiple ? picked : (picked[0] ?? null))}</>}</Shown>
      ) : drawn.length || !(none === undefined || isText(none)) ? (
        <Shown none="">{(picked, stored) => <>{picked.length ? picked.map((one, at) => <>{at ? ", " : ""}{nodeOf(one) ?? stored[at]!.label}</>) : none}</>}</Shown>
      ) : (
        <Shown none={none === undefined ? "" : `${none}`} />
      )}
      {write && !multiple
        ? [{ key: "", item: null as unknown }, ...nodes].map((one) => (
            <template data-for={one.key}>{write(one.item)}</template>
          ))
        : null}
      {write ? null : drawn.map(([one, node]) => <template data-for={one}>{node}</template>)}
      {!write && none !== undefined ? <template data-for="">{none}</template> : null}
    </>
  );
}

type Draw = (picked: readonly unknown[], stored: Stored) => JSX.Element;

function Drawn({ children }: { children: Draw }) {
  const { picked, stored } = $use(ComboboxContext);
  return <span class="contents">{children(picked, stored)}</span>;
}

function Shown({ none, children }: { none: string; children?: Draw }) {
  const { id, picked, stored } = $use(ComboboxContext);
  const text = $derived(picked.length ? stored.map((one) => one.label).join(", ") : none);
  return (
    <span data-slot="combobox-value" class="contents" data-value-of={id}>
      {children ? children(picked, stored) : text}
    </span>
  );
}

export type ComboboxTriggerProps = ButtonPartProps;

export function ComboboxTrigger({ class: look, id: own, disabled, nativeButton = true, render, style, children, type, ...props }: ComboboxTriggerProps) {
  const { id, parts, picked } = $use(ComboboxContext);
  const { key } = $use(ComboboxText);
  const { disabled: off, readOnly, required } = $use(ComboboxField);
  if (!parts.outside) parts.control = String(own ?? parts.control);
  return (
    <Slot
      of={render ?? <button />}
      type={type ?? (nativeButton ? "button" : undefined)}
      id={(own as string | undefined) ?? (parts.outside ? undefined : parts.control)}
      role={parts.outside ? (nativeButton ? undefined : "button") : "combobox"}
      aria-expanded="false"
      aria-haspopup={parts.outside ? "listbox" : "dialog"}
      aria-controls={id}
      aria-readonly={readOnly || undefined}
      aria-required={(!parts.outside && required) || undefined}
      data-placeholder={picked.map(key).join("") ? undefined : ""}
      data-slot="combobox-trigger"
      popovertarget={id}
      use={nativeButton ? undefined : asButton}
      disabled={nativeButton && !!(disabled ?? off)}
      style={parts.outside ? style : styled({ "--a-open": `--${id}` }, style)}
      aria-disabled={!nativeButton && (disabled ?? off) ? "true" : undefined}
      data-disabled={!nativeButton && (disabled ?? off) ? "" : undefined}
      tabindex={parts.outside ? -1 : nativeButton ? undefined : (disabled ?? off) ? -1 : 0}
      {...props}
      class={cn("cn-combobox-trigger", look)}
    >
      {children}
      <ComboboxTriggerIcon />
    </Slot>
  );
}

const ComboboxTriggerIcon = () => (
  <Icon
    lucide="ChevronDownIcon"
    tabler="IconChevronDown"
    hugeicons="ArrowDown01Icon"
    phosphor="CaretDownIcon"
    remixicon="RiArrowDownSLine"
    class="cn-combobox-trigger-icon pointer-events-none"
  />
);

export type ComboboxClearProps = Omit<Props<"button">, "type">;

export function ComboboxClear({ class: look, disabled, tabindex = -1, ...props }: ComboboxClearProps) {
  const { id, picked } = $use(ComboboxContext);
  const { disabled: off } = $use(ComboboxField);
  return (
    <InputGroupButton
      variant="ghost"
      size="icon-xs"
      data-slot="combobox-clear"
      data-clear-of={id}
      hidden={!picked.length}
      class={cn("cn-combobox-clear", look)}
      tabindex={tabindex}
      {...props}
      disabled={disabled ?? off}
    >
      <Icon lucide="XIcon" tabler="IconX" hugeicons="Cancel01Icon" phosphor="XIcon" remixicon="RiCloseLine" class="cn-combobox-clear-icon pointer-events-none" />
    </InputGroupButton>
  );
}

function Control({ render, inside = false, id: own, disabled, value, style, ...props }: Omit<Props<"input">, "disabled" | "id"> & { render?: Render; inside?: boolean; id?: string; disabled?: boolean }) {
  const { id, parts, text } = $use(ComboboxContext);
  const { disabled: off, readOnly, required } = $use(ComboboxField);
  parts.field = true;
  if (!inside) {
    parts.outside = true;
    parts.control = own ?? parts.control;
  }
  return (
    <Slot
      of={render ?? <input />}
      type="text"
      id={own ?? (inside ? `${id}-search` : parts.control)}
      role="combobox"
      autocomplete="off"
      autocorrect="off"
      autocapitalize="none"
      spellcheck={false}
      aria-expanded="false"
      aria-haspopup="listbox"
      aria-controls={`${id}-list`}
      aria-autocomplete="list"
      aria-required={(!inside && required) || undefined}
      aria-readonly={readOnly || undefined}
      data-input-of={id}
      readonly={readOnly}
      style={inside || parts.chips ? style : styled({ "--a-open": `--${id}` }, style)}
      {...props}
      value={value == null ? (inside ? "" : text) : `${value}`}
      disabled={disabled ?? off}
    />
  );
}

function Keys() {
  const { parts, options } = $use(ComboboxContext);
  if (parts.field) return null;
  return <Control render={<input use={noText} />} inside class="sr-only" maxlength={0} tabindex={-1} aria-autocomplete="none" aria-labelledby={options.inline ? undefined : parts.control} />;
}

export type ComboboxInputProps = { render?: Render } & Omit<Props<"input">, "disabled" | "id"> & { id?: string; disabled?: boolean; showTrigger?: boolean; showClear?: boolean };

export function ComboboxInput({ class: look, children, disabled, render, showTrigger = true, showClear = false, id: own, ...props }: ComboboxInputProps) {
  const { id } = $use(ComboboxContext);
  const { disabled: off } = $use(ComboboxField);
  const inside = $use(Inside);
  return (
    <InputGroup class={cn("cn-combobox-input w-auto", look)}>
      <Control render={<InputGroupInput render={render} />} inside={inside} id={own} {...props} disabled={disabled} />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            data-slot="input-group-button"
            tabindex={-1}
            aria-expanded="false"
            aria-haspopup="listbox"
            aria-controls={id}
            popovertarget={id}
            disabled={disabled ?? off}
            class="cn-combobox-trigger group-has-[[data-slot=combobox-clear]:not([hidden])]/input-group:hidden data-pressed:bg-transparent"
          >
            <ComboboxTriggerIcon />
          </InputGroupButton>
        )}
        {showClear && <ComboboxClear disabled={disabled ?? off} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  );
}

export type ComboboxContentProps = { render?: Render } & Props<"div"> & Placement & { anchor?: string; initialFocus?: string | false; finalFocus?: string | false };

export function ComboboxContent({ class: look, side = "bottom", sideOffset, align = "start", alignOffset, anchor, initialFocus, finalFocus, style, children, render, ...props }: ComboboxContentProps) {
  const { id, parts, modal, begin, options } = $use(ComboboxContext);
  const color = $use(MenuColor);
  return (
    <div class="anchoring">
      <Slot
        of={render ?? <div />}
        id={id}
        popover="manual"
        role={parts.outside ? "presentation" : "dialog"}
        tabindex={-1}
        aria-labelledby={parts.outside ? undefined : parts.control}
        data-slot="combobox-content"
        data-side={side}
        data-align={align}
        data-chips={anchor !== undefined || parts.chips ? "true" : "false"}
        data-modal={modal || undefined}
        style={styled(offsets(anchor ?? `--${id}`, sideOffset ?? 6, alignOffset ?? 0), style)}
        {...props}
        class={colored(
          color,
          placed(side, align),
          "outline-none",
          "cn-combobox-content cn-combobox-content-logical cn-menu-target cn-menu-translucent group/combobox-content max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))] origin-(--transform-origin) data-[chips=true]:min-w-(--anchor-width)",
          look,
        )}
        data-begin={begin ? "" : undefined}
        use={combobox.with({ ...options, first: initialFocus, final: finalFocus })}
      >
        <Inside.Provider value={true}>
          {children}
          <Keys />
        </Inside.Provider>
      </Slot>
      {(typeof sideOffset === "function" || typeof alignOffset === "function") && <OffsetBy id={id} side={typeof sideOffset === "function" ? sideOffset : undefined} align={typeof alignOffset === "function" ? alignOffset : undefined} />}
      {modal && <span hidden use={shield.with({ of: id, field: true })} />}
    </div>
  );
}

type Item = any;
type Rows = Children | ((item: Item, index: number) => Children);

const rows = (children: Rows | undefined, items: readonly unknown[]): Children =>
  typeof children === "function" ? items.map((item, index) => (children as (item: Item, index: number) => Children)(item, index)) : children;

export type ComboboxListProps = Omit<Props<"div">, "children"> & { children?: Rows; render?: Render };

export function ComboboxList({ class: look, render, children, ...props }: ComboboxListProps) {
  const { id, items, multiple, parts, begin, options } = $use(ComboboxContext);
  const inside = $use(Inside);
  const attributes = {
    role: "listbox",
    id: `${id}-list`,
    tabindex: -1,
    "aria-labelledby": parts.control,
    "aria-multiselectable": multiple || undefined,
    "data-slot": "combobox-list",
    class: cn("cn-combobox-list overflow-y-auto overscroll-contain", look),
  } as const;
  if (options.inline && !inside)
    return (
      <Slot of={render ?? <div />} {...attributes} {...props} data-begin={begin ? "" : undefined} use={combobox.with(options)}>
        {rows(children, items)}
      </Slot>
    );
  return (
    <Slot of={render ?? <div />} {...attributes} {...props}>
      {inNewRow(id) && !options.inline ? <Late>{rows(children, items)}</Late> : rows(children, items)}
    </Slot>
  );
}

export type ComboboxItemProps = { render?: Render } & Omit<Props<"div">, "disabled"> & { value?: unknown; disabled?: boolean };

export function ComboboxItem({ class: look, value = null, disabled = false, children, render, ...props }: ComboboxItemProps) {
  const { picked } = $use(ComboboxContext);
  const { key, label, same } = $use(ComboboxText);
  const own = key(value);
  const shown = label(value);
  return (
    <Slot
      of={render ?? <div />}
      role="option"
      tabindex={-1}
      data-slot="combobox-item"
      data-value={own}
      data-json={jsonOf(value)}
      data-label={shown === own ? undefined : shown}
      aria-selected={picked.some((one) => same(value, one))}
      {...props}
      class={cn(
        "cn-combobox-item relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        look,
      )}
      aria-disabled={disabled || undefined}
    >
      {children}
      <span class="cn-combobox-item-indicator not-in-aria-selected:hidden" aria-hidden="true">
        <Icon
          lucide="CheckIcon"
          tabler="IconCheck"
          hugeicons="Tick02Icon"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
          class="cn-combobox-item-indicator-icon pointer-events-none"
        />
      </span>
    </Slot>
  );
}

export type ComboboxGroupProps = { render?: Render } & Props<"div"> & { items?: readonly unknown[] };

export function ComboboxGroup({ class: look, items = [], children, ...props }: ComboboxGroupProps) {
  return (
    <MenuGroup data-slot="combobox-group" class={cn("cn-combobox-group", look)} {...props}>
      <Collection.Provider value={items}>{children}</Collection.Provider>
    </MenuGroup>
  );
}

export type ComboboxLabelProps = { render?: Render } & Props<"div">;

export function ComboboxLabel({ class: look, ...props }: ComboboxLabelProps) {
  return <MenuLabel data-slot="combobox-label" class={cn("cn-combobox-label", look)} {...props} />;
}

export function ComboboxCollection({ children }: { children?: Rows }) {
  const items = $use(Collection);
  return <>{rows(children, items)}</>;
}

export type ComboboxEmptyProps = { render?: Render } & Props<"div">;

export function ComboboxEmpty({ class: look, children, render, ...props }: ComboboxEmptyProps) {
  return (
    <Slot of={render ?? <div />} role="status" aria-live="polite" aria-atomic="true" data-slot="combobox-empty" {...props} class={cn("cn-combobox-empty", look)}>
      {children}
    </Slot>
  );
}

export type ComboboxSeparatorProps = { render?: Render } & Props<"div">;

export function ComboboxSeparator({ class: look, children, render, ...props }: ComboboxSeparatorProps) {
  return (
    <Slot of={render ?? <div />} role="separator" aria-orientation="horizontal" data-slot="combobox-separator" {...props} class={cn("cn-combobox-separator", look)}>
      {children}
    </Slot>
  );
}

export type ComboboxChipsProps = { render?: Render } & Props<"div">;

export function ComboboxChips({ class: look, style, children, render, ...props }: ComboboxChipsProps) {
  const { id, parts, picked } = $use(ComboboxContext);
  parts.chips = true;
  return (
    <Slot
      of={render ?? <div />}
      role={picked.length ? "toolbar" : undefined}
      data-slot="combobox-chips"
      data-chips-of={id}
      style={styled({ "--a-open": `--${id}` }, style)}
      {...props}
      class={cn("cn-combobox-chips", look)}
    >
      {children}
    </Slot>
  );
}

export type ComboboxChipProps = { render?: Render } & Props<"div"> & { showRemove?: boolean };

export function ComboboxChip({ class: look, children, showRemove = true, render, ...props }: ComboboxChipProps) {
  const { disabled, readOnly } = $use(ComboboxField);
  const turn = $use(Turn);
  return (
    <Slot
      of={render ?? <div />}
      tabindex={-1}
      data-slot="combobox-chip"
      data-chip={turn ? turn.keys[turn.next++] : undefined}
      aria-disabled={disabled || undefined}
      aria-readonly={readOnly || undefined}
      {...props}
      class={cn("cn-combobox-chip has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50", look)}
    >
      {children}
      {showRemove && (
        <Button variant="ghost" size="icon-xs" tabindex={-1} aria-disabled={disabled || readOnly || undefined} data-disabled={disabled ? "" : undefined} class="cn-combobox-chip-remove" data-slot="combobox-chip-remove" data-chip-remove="">
          <Icon
            lucide="XIcon"
            tabler="IconX"
            hugeicons="Cancel01Icon"
            phosphor="XIcon"
            remixicon="RiCloseLine"
            class="cn-combobox-chip-indicator-icon pointer-events-none"
          />
        </Button>
      )}
    </Slot>
  );
}

export type ComboboxChipsInputProps = { render?: Render } & Omit<Props<"input">, "disabled" | "id"> & { id?: string; disabled?: boolean };

export function ComboboxChipsInput({ class: look, render, ...props }: ComboboxChipsInputProps) {
  return <Control render={render} data-slot="combobox-chip-input" class={cn("cn-combobox-chip-input min-w-16 flex-1 outline-none", look)} {...props} />;
}
