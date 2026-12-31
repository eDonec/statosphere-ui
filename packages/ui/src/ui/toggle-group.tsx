import { Slot } from "statosphere";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { rove } from "../lib/roving";
import type { Render } from "../lib/slot";
import type { VariantProps } from "../lib/variants";
import { toggleVariants } from "./toggle";

type Look = VariantProps<typeof toggleVariants>;

const Group = $context<Look & { spacing: number; value: readonly string[]; valued: boolean; disabled: boolean }>({ spacing: 2, value: [], valued: false, disabled: false });

const unnamed = (id: string, valued: boolean) => {
  if (valued) console.error("ToggleGroupItem needs a value when its ToggleGroup has one.");
  return id;
};

const itemsOf = (group: HTMLElement) => [...group.querySelectorAll<HTMLButtonElement>("[data-slot=toggle-group-item]")];

export type ToggleGroupProps = Omit<Props<"div">, "onClick" | "onKeyDown"> &
  Look & {
    render?: Render;
    spacing?: number;
    orientation?: "horizontal" | "vertical";
    multiple?: boolean;
    disabled?: boolean;
    loopFocus?: boolean;
    value?: readonly string[] | null;
    defaultValue?: readonly string[];
    onClick?: (event: MouseEvent) => void;
    onKeyDown?: (event: KeyboardEvent) => void;
    onValueChange?: (value: string[], event: MouseEvent) => void;
  };

export function ToggleGroup({
  class: look,
  variant,
  size,
  spacing = 2,
  orientation = "horizontal",
  multiple = false,
  disabled = false,
  loopFocus = true,
  value = null,
  defaultValue,
  onClick,
  onKeyDown,
  onValueChange,
  render,
  children,
  ...props
}: ToggleGroupProps) {
  const group = $ref<HTMLDivElement>();
  let first = $state<readonly string[]>(value ?? defaultValue ?? []);
  let valued = $state(value !== null || defaultValue !== undefined);
  let own = $state<readonly string[]>(defaultValue ?? []);
  const pressed = $derived(value ?? own);

  const stop = (at?: HTMLElement) => {
    const items = itemsOf(group);
    const only = at ?? items.find((item) => !item.disabled) ?? items[0];
    for (const item of items) item.tabIndex = item === only ? 0 : -1;
  };

  $effect(() => {
    for (const item of itemsOf(group)) {
      item.setAttribute("aria-pressed", String(pressed.includes(item.value)));
      item.disabled = disabled || item.hasAttribute("data-disabled");
    }
  });
  $client(() => stop());

  return (
    <Slot
      of={render ?? <div />}
      role="group"
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      data-multiple={multiple || undefined}
      style={{ "--gap": spacing }}
      {...props}
      ref={group}
      data-disabled={disabled || undefined}
      class={cn(
        "cn-toggle-group group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] data-vertical:flex-col data-vertical:items-stretch",
        look,
      )}
      onClick={(event) => {
        onClick?.(event);
        const item = (event.target as Element).closest<HTMLButtonElement>("[data-slot=toggle-group-item]");
        if (!item || event.defaultPrevented) return;
        const on = pressed.includes(item.value);
        const next = multiple ? (on ? pressed.filter((other) => other !== item.value) : [...pressed, item.value]) : on ? [] : [item.value];
        onValueChange?.(next, event);
        if (!event.defaultPrevented) own = next;
      }}
      onFocusIn={(event) => {
        if ((event.target as Element).matches("[data-slot=toggle-group-item]")) stop(event.target as HTMLElement);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) rove(event, itemsOf(group).filter((item) => !item.disabled), { vertical: orientation === "vertical", loop: loopFocus });
      }}
    >
      <Group.Provider value={{ variant, size, spacing, disabled, value: first, valued }}>{children}</Group.Provider>
    </Slot>
  );
}

export type ToggleGroupItemProps = Omit<Props<"button">, "onClick" | "value"> &
  Look & {
    value?: string;
    onClick?: (event: MouseEvent) => void;
    onPressedChange?: (pressed: boolean, event: MouseEvent) => void;
  };

export function ToggleGroupItem({
  class: look,
  variant = "default",
  size = "default",
  value,
  disabled = false,
  onClick,
  onPressedChange,
  type = "button",
  ...props
}: ToggleGroupItemProps) {
  const group = $use(Group);
  const id = $id();
  const own = $derived(value || id);
  const drawn = { variant: group.variant ?? variant, size: group.size ?? size };
  return (
    <button
      type={type}
      data-slot="toggle-group-item"
      data-variant={drawn.variant}
      data-size={drawn.size}
      data-spacing={group.spacing}
      {...props}
      value={value || unnamed(id, group.valued)}
      aria-pressed={(group.value ?? []).includes(own)}
      disabled={disabled || group.disabled}
      data-disabled={disabled || undefined}
      class={cn(
        "cn-toggle-group-item shrink-0 focus:z-10 focus-visible:z-10 group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:border-s-0 group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-s group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t",
        toggleVariants(drawn),
        look,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onPressedChange?.(event.currentTarget.ariaPressed !== "true", event);
      }}
    />
  );
}
