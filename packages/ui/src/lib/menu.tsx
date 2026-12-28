import type { Children } from "statosphere";
import menu, { type MenuOptions } from "../behaviours/menu.client";
import { cn } from "./cn";
import { type Placement, offsets, placed } from "./placement";
import type { Props } from "./props";
import { type Attributes, ButtonPart, type PartProps } from "./slot";

interface Root {
  id: string;
  modal: boolean;
  options: MenuOptions;
}

type Choice = string | number;
type Change<Value> = (value: Value, event: MouseEvent) => void;

const MenuContext = $context<Root>();
const GroupContext = $context<string | null>(null);
const RadioContext = $context.live<{ picked: Choice | null; asked: Choice | null }>();
export const MenuColor = $context<"default" | "inverted" | "default-translucent" | "inverted-translucent">("default");

const anchorOf = (id: string): string => `--${id}`;

export interface MenuRootProps {
  modal?: boolean;
  loopFocus?: boolean;
  highlightItemOnHover?: boolean;
  closeParentOnEsc?: boolean;
  orientation?: "horizontal" | "vertical";
  children?: Children;
}

export function MenuRoot({ modal = true, loopFocus = true, highlightItemOnHover = true, closeParentOnEsc = false, orientation = "vertical", children }: MenuRootProps) {
  const id = $id();
  return (
    <MenuContext.Provider
      value={{ id, modal, options: { still: !loopFocus || undefined, plain: !highlightItemOnHover || undefined, escapeAll: closeParentOnEsc || undefined, horizontal: orientation === "horizontal" || undefined } }}
    >
      {children}
    </MenuContext.Provider>
  );
}

export type MenuTriggerProps = PartProps & { openOnHover?: boolean; delay?: number; closeDelay?: number };

export function MenuTrigger({ openOnHover = false, delay, closeDelay, ...props }: MenuTriggerProps) {
  const { id } = $use(MenuContext);
  return (
    <ButtonPart
      attributes={{
        id: `${id}-trigger`,
        "aria-haspopup": "menu",
        popovertarget: id,
        style: { "anchor-name": anchorOf(id) },
        ...(openOnHover ? { "data-hover": "", "data-delay": delay, "data-close-delay": closeDelay } : {}),
      }}
      {...props}
    />
  );
}

export type MenuPopupProps = Props<"div"> & Placement & { sub?: boolean };

export function MenuPopup({ sub = false, side = "bottom", align = "start", sideOffset = 0, alignOffset = 0, class: look, style, ...props }: MenuPopupProps) {
  const { id, modal, options } = $use(MenuContext);
  const color = $use(MenuColor);
  const attributes = {
    id,
    popover: "auto",
    role: "menu",
    tabindex: -1,
    "aria-labelledby": `${id}-trigger`,
    "data-side": side,
    "data-align": align,
    class: cn(placed(side, align), "outline-none", look, color.startsWith("inverted") && "dark", color.endsWith("translucent") && "cn-menu-translucent"),
    style: { ...offsets(anchorOf(id), sideOffset, alignOffset), ...(style as object | undefined) },
  } as const;
  return sub ? <div {...attributes} {...props} /> : <div {...attributes} data-modal={modal || undefined} {...props} use={menu.with(options)} />;
}

export type MenuItemProps = Omit<Props<"div">, "disabled"> & { disabled?: boolean; closeOnClick?: boolean; label?: string };

const itemAttributes = (role: string, disabled: boolean, closeOnClick: boolean, label: string | undefined): Attributes => ({
  role,
  tabindex: -1,
  "aria-disabled": disabled || undefined,
  "data-keep-open": closeOnClick ? undefined : "",
  "data-label": label,
});

export function MenuItem({ disabled = false, closeOnClick = true, label, ...props }: MenuItemProps) {
  return <div {...itemAttributes("menuitem", disabled, closeOnClick, label)} {...props} />;
}

export type MenuSubTriggerProps = Omit<Props<"div">, "disabled"> & { disabled?: boolean; label?: string; openOnHover?: boolean; delay?: number; closeDelay?: number };

export function MenuSubTrigger({ disabled = false, label, openOnHover = true, delay, closeDelay, style, ...props }: MenuSubTriggerProps) {
  const { id } = $use(MenuContext);
  return (
    <div
      {...itemAttributes("menuitem", disabled, false, label)}
      id={`${id}-trigger`}
      aria-haspopup="menu"
      aria-controls={id}
      aria-expanded="false"
      data-hover={openOnHover ? undefined : "false"}
      data-delay={delay}
      data-close-delay={closeDelay}
      style={{ "anchor-name": anchorOf(id), ...(style as object | undefined) }}
      {...props}
    />
  );
}

export function MenuGroup({ children, ...props }: Props<"div">) {
  const id = $id();
  return (
    <div role="group" aria-labelledby={`${id}-label`} {...props}>
      <GroupContext.Provider value={id}>{children}</GroupContext.Provider>
    </div>
  );
}

export function MenuLabel(props: Props<"div">) {
  const group = $use(GroupContext);
  return <div id={group ? `${group}-label` : undefined} role="presentation" {...props} />;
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
  let own = $state(defaultChecked);
  const on = $derived(checked ?? own);
  return (
    <div
      {...itemAttributes("menuitemcheckbox", disabled, closeOnClick, label)}
      {...props}
      aria-checked={on}
      onClick={(event) => {
        onClick?.(event);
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
  return (
    <div
      {...itemAttributes("menuitemradio", disabled, closeOnClick, label)}
      {...props}
      aria-checked={radio.picked === value}
      onClick={(event) => {
        onClick?.(event);
        radio.asked = value;
      }}
    >
      {children}
    </div>
  );
}
