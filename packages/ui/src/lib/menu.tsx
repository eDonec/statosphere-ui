import { type Children, Slot } from "statosphere";
import contextMenu from "../behaviours/context-menu.client";
import menu, { type MenuOptions } from "../behaviours/menu.client";
import menuHover from "../behaviours/menu-hover.client";
import { cn } from "./cn";
import { type Placement, offsets, placed } from "./placement";
import { FirstTrigger, Opening, type OpenProps } from "./opening";
import { FocusBy, type FocusWish } from "./focus-by";
import { OffsetBy } from "./offset-by";
import { Payload, type PayloadChildren, written } from "./payload";
import type { Props } from "./props";
import { styled } from "./style";
import type { ButtonPartProps, Render } from "./slot";

interface Root {
  id: string;
  modal: boolean;
  atCursor: boolean;
  lying: boolean;
  begin: boolean;
  marks: { [name: `data-${string}` | `aria-${string}`]: string | number | boolean | undefined };
  apart: boolean;
}

interface Named {
  id?: string | undefined;
}

type Choice = string | number;
type Change<Value> = (value: Value, event: MouseEvent) => void;

const MenuContext = $context<Root>();
const Outside = $context<string | null>(null);
const MenuTriggerId = $context<Named | null>(null);
export const MenuDisabled = $context<boolean>(false);
export const MenuBar = $context<{ modal: boolean } | null>(null);
const GroupContext = $context<string | null>(null);
const RadioContext = $context.live<{ picked: Choice | null; asked: Choice | null }>();

const anchorOf = (id: string): string => `--${id}`;

export interface MenuRootProps<Payload = unknown> extends OpenProps {
  id?: string;
  handle?: string;
  defaultOpen?: boolean;
  disabled?: boolean;
  modal?: boolean;
  loopFocus?: boolean;
  highlightItemOnHover?: boolean;
  closeParentOnEsc?: boolean;
  orientation?: "horizontal" | "vertical";
  children?: PayloadChildren<Payload>;
}

export function MenuRoot<Given>({
  id: given,
  handle,
  open,
  defaultOpen,
  triggerId,
  defaultTriggerId,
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
}: MenuRootProps<Given> & { atCursor?: boolean }) {
  const own = $id();
  const id = given ?? handle ?? own;
  const bar = $use(MenuBar);
  const off = $use(MenuDisabled);
  const named: Named = {};
  return (
    <MenuContext.Provider
      value={{ id, apart: !!handle, modal: bar?.modal ?? modal, atCursor, lying: orientation === "horizontal", begin: open === undefined && !!defaultOpen, marks: { "data-still": loopFocus ? undefined : "", "data-plain": highlightItemOnHover ? undefined : "", "data-escape-all": closeParentOnEsc ? "" : undefined } }}
    >
      <Outside.Provider value={id}>
        <MenuTriggerId.Provider value={named}>
          <MenuDisabled.Provider value={disabled || off}>{typeof children === "function" ? <Payload id={id}>{children}</Payload> : children}</MenuDisabled.Provider>
        </MenuTriggerId.Provider>
      </Outside.Provider>
      {(open !== undefined || onOpenChange || onOpenChangeComplete) && <Opening id={id} open={open} triggerId={triggerId} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete} />}
      {open === undefined && defaultOpen && defaultTriggerId && <FirstTrigger id={id} triggerId={defaultTriggerId ?? ""} />}
    </MenuContext.Provider>
  );
}

export type MenuTriggerProps = ButtonPartProps & { payload?: unknown; handle?: string; openOnHover?: boolean; delay?: number; closeDelay?: number };

export function MenuTrigger({ handle, nativeButton = true, payload, openOnHover = false, delay, closeDelay, disabled = false, render, style, children, type, ...props }: MenuTriggerProps) {
  const around = $use(Outside);
  const id = handle ?? around;
  if (!id) throw new Error("A trigger that stands outside its menu needs `handle`, the `handle` or `id` of the menu.");
  const off = $use(MenuDisabled);
  const bar = $use(MenuBar);
  const named = $use(MenuTriggerId);
  if (named && !handle) named.id = (props.id as string | undefined) ?? `${id}-trigger`;
  return (
    <Slot
      of={render ?? <button />}
      type={type ?? (nativeButton ? "button" : undefined)}
      id={handle ? undefined : `${id}-trigger`}
      role={bar ? "menuitem" : nativeButton ? undefined : "button"}
      disabled={(nativeButton && (disabled || off)) || undefined}
      aria-haspopup="menu"
      aria-expanded="false"
      popovertarget={id}
      data-payload={written(payload)}
      style={styled({ "--a-open": anchorOf(id) }, style)}
      use={openOnHover ? menuHover.with({ of: id, delay, closeDelay }) : undefined}
      aria-disabled={!nativeButton && (disabled || off) ? "true" : undefined}
      data-disabled={!nativeButton && (disabled || off) ? "" : undefined}
      tabindex={nativeButton ? undefined : disabled || off ? -1 : 0}
      {...props}
    >
      {children}
    </Slot>
  );
}

export type MenuAreaProps = Props<"div"> & { render?: Render };

export function MenuArea({ render, style, children, ...props }: MenuAreaProps) {
  const { id } = $use(MenuContext);
  return (
    <Slot of={render ?? <div />} id={`${id}-trigger`} style={styled({ "-webkit-touch-callout": "none" }, style)} {...props}>
      {children}
    </Slot>
  );
}

export type MenuPopupProps = Props<"div"> & Placement & { sub?: boolean; gap?: number; shift?: number; finalFocus?: FocusWish; render?: Render };

export function MenuPopup({ sub = false, finalFocus, side = "bottom", align = "start", gap = 0, shift = 0, sideOffset, alignOffset, class: look, style, render, children, ...props }: MenuPopupProps) {
  const { id, apart, modal, atCursor, lying, begin, marks } = $use(MenuContext);
  const disabled = $use(MenuDisabled);
  const named = $use(MenuTriggerId);
  const attributes = {
    id,
    popover: atCursor ? "manual" : "auto",
    role: "menu",
    tabindex: -1,
    ...(atCursor ? {} : { "aria-labelledby": named?.id ?? (apart ? undefined : `${id}-trigger`) }),
    "data-side": side,
    "data-align": align,
    "data-lying": lying ? "" : undefined,
    ...marks,
    "aria-disabled": disabled || undefined,
    class: cn(placed(side, align), atCursor ? "at-cursor" : sub && "any-side", "outline-none", look),
    style: styled(offsets(anchorOf(id), sideOffset ?? gap, alignOffset ?? shift), style),
  } as const;
  return (
    <div class="anchoring">
      {sub || (atCursor && disabled) ? (
        <Slot of={render ?? <div />} {...attributes} {...props}>
          {children}
        </Slot>
      ) : atCursor ? (
        <Slot of={render ?? <div />} {...attributes} data-modal="" {...props} data-begin={begin ? "" : undefined} use={contextMenu.with({ last: typeof finalFocus === "function" ? undefined : finalFocus })}>
          {children}
        </Slot>
      ) : (
        <Slot of={render ?? <div />} {...attributes} data-modal={modal || undefined} {...props} data-begin={begin ? "" : undefined} use={menu.with({ last: typeof finalFocus === "function" ? undefined : finalFocus })}>
          {children}
        </Slot>
      )}
      {(typeof sideOffset === "function" || typeof alignOffset === "function") && <OffsetBy id={id} side={typeof sideOffset === "function" ? sideOffset : undefined} align={typeof alignOffset === "function" ? alignOffset : undefined} />}
      {(typeof finalFocus === "function") && <FocusBy id={id} last={typeof finalFocus === "function" ? finalFocus : undefined} />}
    </div>
  );
}

export type MenuItemProps = Omit<Props<"div">, "disabled"> & { disabled?: boolean; closeOnClick?: boolean; label?: string };
export type MenuActionProps = MenuItemProps & { render?: Render };

export function MenuItem({ disabled = false, closeOnClick = true, label, render, children, ...props }: MenuActionProps) {
  const off = $use(MenuDisabled);
  return (
    <Slot
      of={render ?? <div />}
      role="menuitem"
      tabindex={-1}
      aria-disabled={disabled || off || undefined}
      data-keep-open={closeOnClick ? undefined : ""}
      data-label={label}
      {...props}
    >
      {children}
    </Slot>
  );
}

export type MenuSubTriggerProps = { render?: Render } & Omit<Props<"div">, "disabled"> & { disabled?: boolean; label?: string; openOnHover?: boolean; delay?: number; closeDelay?: number };

export function MenuSubTrigger({ disabled = false, label, openOnHover = true, delay, closeDelay, style, children, render, ...props }: MenuSubTriggerProps) {
  const { id } = $use(MenuContext);
  const named = $use(MenuTriggerId);
  const off = $use(MenuDisabled);
  if (named && props.id) named.id = props.id as string;
  return (
    <Slot
      of={render ?? <div />}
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
      style={styled({ "--a-open": anchorOf(id) }, style)}
      {...props}
    >
      {children}
    </Slot>
  );
}

export function MenuGroup({ children, render, ...props }: Props<"div"> & { render?: Render }) {
  const id = $id();
  return (
    <Slot of={render ?? <div />} role="group" aria-labelledby={`${id}-label`} {...props}>
      <GroupContext.Provider value={id}>{children}</GroupContext.Provider>
    </Slot>
  );
}

export function MenuLabel({ render, children, ...props }: Props<"div"> & { render?: Render }) {
  const group = $use(GroupContext);
  return (
    <Slot of={render ?? <div />} id={group ? `${group}-label` : undefined} role="presentation" {...props}>
      {children}
    </Slot>
  );
}

export type MenuCheckboxItemProps = { render?: Render } & MenuItemProps & {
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
  render,
  ...props
}: MenuCheckboxItemProps) {
  const off = $use(MenuDisabled);
  let own = $state(defaultChecked);
  const on = $derived(checked ?? own);
  return (
    <Slot
      of={render ?? <div />}
      role="menuitemcheckbox"
      tabindex={-1}
      aria-disabled={disabled || off || undefined}
      data-keep-open={closeOnClick ? undefined : ""}
      data-label={label}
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
    </Slot>
  );
}

export type MenuRadioGroupProps = { render?: Render } & Props<"div"> & { value?: Choice | null; defaultValue?: Choice | null; onValueChange?: Change<Choice> };

export function MenuRadioGroup({ value, defaultValue = null, onValueChange, onClick, children, render, ...props }: MenuRadioGroupProps) {
  const id = $id();
  let own = $state(defaultValue);
  const picked = $derived(value === undefined ? own : value);
  let asked = $state<Choice | null>(null);
  return (
    <Slot
      of={render ?? <div />}
      role="group"
      aria-labelledby={`${id}-label`}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (asked === null) return;
        onValueChange?.(asked, event);
        if (!event.defaultPrevented) own = asked;
        asked = null;
      }}
    >
      <GroupContext.Provider value={id}>
        <RadioContext.Provider value={{ picked, asked }}>{children}</RadioContext.Provider>
      </GroupContext.Provider>
    </Slot>
  );
}

export type MenuRadioItemProps = { render?: Render } & MenuItemProps & { value: Choice };

export function MenuRadioItem({ value, onClick, disabled = false, closeOnClick = false, label, children, render, ...props }: MenuRadioItemProps) {
  const radio = $use(RadioContext);
  const off = $use(MenuDisabled);
  return (
    <Slot
      of={render ?? <div />}
      role="menuitemradio"
      tabindex={-1}
      aria-disabled={disabled || off || undefined}
      data-keep-open={closeOnClick ? undefined : ""}
      data-label={label}
      {...props}
      aria-checked={radio.picked === value}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) radio.asked = value;
      }}
    >
      {children}
    </Slot>
  );
}
