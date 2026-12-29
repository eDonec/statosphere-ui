import type { Children } from "statosphere";
import contextMenu from "../behaviours/context-menu.client";
import menu, { type MenuOptions } from "../behaviours/menu.client";
import menuHover from "../behaviours/menu-hover.client";
import { cn } from "./cn";
import { type Placement, offsets, placed } from "./placement";
import { Opening, type OpenProps } from "./opening";
import type { Props } from "./props";
import { type Attributes, Box, ButtonPart, Part, type PartProps, type Render } from "./slot";
import { styled } from "./style";

interface Root {
  id: string;
  modal: boolean;
  atCursor: boolean;
  lying: boolean;
  options: MenuOptions;
  marks: Attributes;
}

type Choice = string | number;
type Change<Value> = (value: Value, event: MouseEvent) => void;

const MenuContext = $context<Root>();
const Outside = $context<string | null>(null);
export const MenuDisabled = $context<boolean>(false);
export const MenuBar = $context<{ modal: boolean } | null>(null);
const GroupContext = $context<string | null>(null);
const RadioContext = $context.live<{ picked: Choice | null; asked: Choice | null }>();
export const MenuColor = $context<"default" | "inverted" | "default-translucent" | "inverted-translucent">("default");

const anchorOf = (id: string): string => `--${id}`;

export interface MenuRootProps extends OpenProps {
  id?: string;
  defaultOpen?: boolean;
  disabled?: boolean;
  modal?: boolean;
  loopFocus?: boolean;
  highlightItemOnHover?: boolean;
  closeParentOnEsc?: boolean;
  orientation?: "horizontal" | "vertical";
  children?: Children;
}

export function MenuRoot({
  id: given,
  open,
  defaultOpen,
  triggerId,
  onOpenChange,
  onOpenChangeComplete,
  disabled = false,
  modal = true,
  loopFocus = true,
  highlightItemOnHover = true,
  closeParentOnEsc = false,
  orientation = "vertical",
  atCursor = false,
  children,
}: MenuRootProps & { atCursor?: boolean }) {
  const own = $id();
  const id = given ?? own;
  const bar = $use(MenuBar);
  const off = $use(MenuDisabled);
  return (
    <MenuContext.Provider
      value={{ id, modal: bar?.modal ?? modal, atCursor, lying: orientation === "horizontal", options: { open: (open === undefined && defaultOpen) || undefined }, marks: { "data-still": loopFocus ? undefined : "", "data-plain": highlightItemOnHover ? undefined : "", "data-escape-all": closeParentOnEsc ? "" : undefined } }}
    >
      <Outside.Provider value={id}>
        <MenuDisabled.Provider value={disabled || off}>{children}</MenuDisabled.Provider>
      </Outside.Provider>
      {(open !== undefined || onOpenChange || onOpenChangeComplete) && <Opening id={id} open={open} triggerId={triggerId} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} />}
    </MenuContext.Provider>
  );
}

export type MenuTriggerProps = PartProps & { handle?: string; openOnHover?: boolean; delay?: number; closeDelay?: number };

export function MenuTrigger({ handle, openOnHover = false, delay, closeDelay, disabled = false, style, ...props }: MenuTriggerProps) {
  const around = $use(Outside);
  const id = handle ?? around;
  if (!id) throw new Error("A trigger that stands outside its menu needs `handle`, the `id` of the menu.");
  const off = $use(MenuDisabled);
  const bar = $use(MenuBar);
  return (
    <ButtonPart
      attributes={{
        ...(handle ? {} : { id: `${id}-trigger` }),
        ...(bar ? { role: "menuitem" } : {}),
        ...(disabled || off ? { disabled: true } : {}),
        "aria-haspopup": "menu",
        "aria-expanded": "false",
        popovertarget: id,
        style: styled({ "anchor-name": anchorOf(id) }, style),
        ...(openOnHover ? { use: menuHover.with({ of: id, delay, closeDelay }) } : {}),
      } as Attributes}
      {...props}
    />
  );
}

export type MenuAreaProps = Props<"div"> & { render?: Render };

export function MenuArea({ render, style, children, ...props }: MenuAreaProps) {
  const { id } = $use(MenuContext);
  const attributes = { id: `${id}-trigger`, style: styled({ "-webkit-touch-callout": "none" }, style) };
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }}>
      {children}
    </Part>
  ) : (
    <div {...attributes} {...props}>
      {children}
    </div>
  );
}

function CursorPopup({ render, options, children, ...props }: Props<"div"> & { render?: Render | undefined; options: MenuOptions }) {
  return render ? (
    <Part render={render} attributes={{ ...props, use: contextMenu.with(options) } as Attributes}>
      {children}
    </Part>
  ) : (
    <div {...props} use={contextMenu.with(options)}>
      {children}
    </div>
  );
}

function TriggerPopup({ render, options, children, ...props }: Props<"div"> & { render?: Render | undefined; options: MenuOptions }) {
  return render ? (
    <Part render={render} attributes={{ ...props, use: menu.with(options) } as Attributes}>
      {children}
    </Part>
  ) : (
    <div {...props} use={menu.with(options)}>
      {children}
    </div>
  );
}

function MenuBox({ by, options, ...props }: Props<"div"> & { render?: Render | undefined; by: "cursor" | "trigger" | undefined; options: MenuOptions }) {
  return by === "cursor" ? <CursorPopup options={options} {...props} /> : by ? <TriggerPopup options={options} {...props} /> : <Box {...props} />;
}

export type MenuPopupProps = Props<"div"> & Placement & { render?: Render; sub?: boolean; finalFocus?: string | false };

export function MenuPopup({ sub = false, finalFocus, side = "bottom", align = "start", sideOffset = 0, alignOffset = 0, class: look, style, render, ...props }: MenuPopupProps) {
  const { id, modal, atCursor, lying, options, marks } = $use(MenuContext);
  const disabled = $use(MenuDisabled);
  const color = $use(MenuColor);
  return (
    <div class="anchoring">
      <MenuBox
        render={render}
        by={sub || (atCursor && disabled) ? undefined : atCursor ? "cursor" : "trigger"}
        options={{ ...options, last: finalFocus }}
        id={id}
        popover={atCursor ? "manual" : "auto"}
        role="menu"
        tabindex={-1}
        aria-labelledby={atCursor ? undefined : `${id}-trigger`}
        data-side={side}
        data-align={align}
        data-lying={lying ? "" : undefined}
        data-still={marks["data-still"]}
        data-plain={marks["data-plain"]}
        data-escape-all={marks["data-escape-all"]}
        aria-disabled={disabled || undefined}
        class={cn(placed(side, align), atCursor ? "at-cursor" : sub && "any-side", "outline-none", look, color.startsWith("inverted") && "dark", color.endsWith("translucent") && "cn-menu-translucent")}
        style={styled(offsets(anchorOf(id), sideOffset, alignOffset), style)}
        data-modal={sub ? undefined : atCursor ? (disabled ? undefined : "") : modal || undefined}
        {...props}
      />
    </div>
  );
}

export type MenuItemProps = Omit<Props<"div">, "disabled"> & { disabled?: boolean; closeOnClick?: boolean; label?: string };
export type MenuActionProps = MenuItemProps & { render?: Render };

const itemAttributes = (role: string, disabled: boolean, closeOnClick: boolean, label: string | undefined): Attributes => ({
  role,
  tabindex: -1,
  "aria-disabled": disabled || undefined,
  "data-keep-open": closeOnClick ? undefined : "",
  "data-label": label,
});

export function MenuItem({ disabled = false, closeOnClick = true, label, render, children, ...props }: MenuActionProps) {
  const off = $use(MenuDisabled);
  const attributes = itemAttributes("menuitem", disabled || off, closeOnClick, label);
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }} children={children} />
  ) : (
    <div {...attributes} {...props}>
      {children}
    </div>
  );
}

export type MenuSubTriggerProps = Omit<Props<"div">, "disabled"> & { render?: Render; disabled?: boolean; label?: string; openOnHover?: boolean; delay?: number; closeDelay?: number };

export function MenuSubTrigger({ disabled = false, label, openOnHover = true, delay, closeDelay, style, render, ...props }: MenuSubTriggerProps) {
  const { id } = $use(MenuContext);
  const off = $use(MenuDisabled);
  return (
    <Box
      render={render}
      role="menuitem"
      tabindex={-1}
      aria-disabled={disabled || off || undefined}
      data-keep-open=""
      data-label={label}
      id={`${id}-trigger`}
      aria-haspopup="menu"
      aria-controls={id}
      aria-expanded="false"
      data-hover={openOnHover ? undefined : "false"}
      data-delay={delay}
      data-close-delay={closeDelay}
      style={styled({ "anchor-name": anchorOf(id) }, style)}
      {...props}
    />
  );
}

export function MenuGroup({ render, children, ...props }: Props<"div"> & { render?: Render }) {
  const id = $id();
  const attributes = { role: "group", "aria-labelledby": `${id}-label` } as const;
  const content = <GroupContext.Provider value={id}>{children}</GroupContext.Provider>;
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }}>
      {content}
    </Part>
  ) : (
    <div {...attributes} {...props}>
      {content}
    </div>
  );
}

export function MenuLabel({ render, children, ...props }: Props<"div"> & { render?: Render }) {
  const group = $use(GroupContext);
  const attributes = { id: group ? `${group}-label` : undefined, role: "presentation" } as const;
  return render ? (
    <Part render={render} attributes={{ ...attributes, ...(props as Attributes) }}>
      {children}
    </Part>
  ) : (
    <div {...attributes} {...props}>
      {children}
    </div>
  );
}

export type MenuCheckboxItemProps = MenuItemProps & {
  checked?: boolean | null;
  defaultChecked?: boolean;
  onCheckedChange?: Change<boolean>;
};

export function MenuCheckboxItem({
  checked = null,
  defaultChecked = false,
  onCheckedChange,
  onClick,
  disabled = false,
  closeOnClick = false,
  label,
  children,
  ...props
}: MenuCheckboxItemProps) {
  const off = $use(MenuDisabled);
  let own = $state(defaultChecked);
  const on = $derived(checked ?? own);
  return (
    <div
      {...itemAttributes("menuitemcheckbox", disabled || off, closeOnClick, label)}
      {...props}
      aria-checked={on}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        onCheckedChange?.(!on, event);
        if (!event.defaultPrevented) own = !on;
      }}
    >
      {children}
    </div>
  );
}

export type MenuRadioGroupProps = Props<"div"> & { defaultValue?: Choice | null; onValueChange?: Change<Choice> };

export function MenuRadioGroup({ defaultValue = null, onValueChange, onClick, children, ...props }: MenuRadioGroupProps) {
  const id = $id();
  let picked = $state(defaultValue);
  let asked = $state<Choice | null>(null);
  return (
    <div
      role="group"
      aria-labelledby={`${id}-label`}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (asked === null) return;
        onValueChange?.(asked, event);
        if (!event.defaultPrevented) picked = asked;
        asked = null;
      }}
    >
      <GroupContext.Provider value={id}>
        <RadioContext.Provider value={{ picked, asked }}>{children}</RadioContext.Provider>
      </GroupContext.Provider>
    </div>
  );
}

export type MenuRadioItemProps = MenuItemProps & { value: Choice };

export function MenuRadioItem({ value, onClick, disabled = false, closeOnClick = false, label, children, ...props }: MenuRadioItemProps) {
  const radio = $use(RadioContext);
  const off = $use(MenuDisabled);
  return (
    <div
      {...itemAttributes("menuitemradio", disabled || off, closeOnClick, label)}
      {...props}
      aria-checked={radio.picked === value}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) radio.asked = value;
      }}
    >
      {children}
    </div>
  );
}
