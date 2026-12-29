import { Slot } from "statosphere";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import type { Render } from "../lib/slot";

interface Shared {
  name: string;
  form: string | undefined;
  value: string | null;
  disabled: boolean;
  required: boolean;
}

const Group = $context<Shared | null>(null);

export type RadioGroupProps = Omit<Props<"div">, "onClick" | "onKeyDown"> & {
  render?: Render;
  name?: string;
  form?: string;
  value?: string | null;
  defaultValue?: string | null;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  onClick?: (event: MouseEvent) => void;
  onKeyDown?: (event: KeyboardEvent) => void;
  onValueChange?: (value: string, event: MouseEvent) => void;
};

export function RadioGroup({
  class: look,
  name,
  form,
  value = null,
  defaultValue = null,
  disabled = false,
  readOnly = false,
  required = false,
  onClick,
  onKeyDown,
  onValueChange,
  render,
  children,
  ...props
}: RadioGroupProps) {
  const own = $id();
  const group = $ref<HTMLDivElement>();
  const shared = name ?? own;
  let first = $state(value ?? defaultValue);
  let last = $state(value ?? defaultValue);

  $effect(() => {
    last = group.querySelector<HTMLInputElement>("input[type=radio]:checked")?.value ?? null;
    const form = group.closest("form");
    const reset = () => (last = defaultValue);
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  });
  $effect(() => {
    if (value !== null) last = value;
    for (const item of group.querySelectorAll<HTMLInputElement>("input[type=radio]")) {
      if (item.name !== shared) continue;
      if (value !== null) item.checked = item.value === value;
      item.disabled = disabled || item.hasAttribute("data-disabled");
    }
  });

  return (
    <Slot
      of={render ?? <div />}
      role="radiogroup"
      data-slot="radio-group"
      {...props}
      ref={group}
      aria-disabled={disabled || undefined}
      aria-readonly={readOnly || undefined}
      aria-required={required || undefined}
      class={cn("cn-radio-group w-full", look)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const items = [...group.querySelectorAll<HTMLInputElement>("input[type=radio]:enabled")].filter((item) => item.name === shared);
        const at = items.indexOf(event.target as HTMLInputElement);
        const back = group.matches(":dir(rtl)") ? "ArrowRight" : "ArrowLeft";
        if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || at < 0 || !event.key.startsWith("Arrow")) return;
        event.preventDefault();
        const next = items.at((at + (event.key === "ArrowUp" || event.key === back ? -1 : 1)) % items.length)!;
        next.focus();
        next.click();
      }}
      onClick={(event) => {
        onClick?.(event);
        const item = event.target as HTMLInputElement;
        if (event.defaultPrevented || item.name !== shared || item.type !== "radio" || item.value === last) return;
        const locked = readOnly || item.ariaReadOnly === "true";
        if (!locked) onValueChange?.(item.value, event);
        if (locked || (value !== null && value !== item.value)) event.preventDefault();
        else if (!event.defaultPrevented) last = item.value;
      }}
    >
      <Group.Provider value={{ name: shared, form: form ?? (name === undefined && !required ? "" : undefined), value: first, disabled, required }}>
        {children}
      </Group.Provider>
    </Slot>
  );
}

export type RadioGroupItemProps = Omit<Props<"input">, "type" | "value" | "checked" | "children" | "readonly"> & { value: string; readOnly?: boolean };

export function RadioGroupItem({ class: look, value, disabled = false, readOnly = false, ...props }: RadioGroupItemProps) {
  const group = $use(Group);
  const off = group?.disabled ?? false;
  return (
    <input
      type="radio"
      role="radio"
      data-slot="radio-group-item"
      name={group?.name}
      form={group?.form}
      required={group?.required}
      {...props}
      value={value}
      checked={group?.value === value}
      disabled={disabled || off}
      data-disabled={disabled || undefined}
      aria-readonly={readOnly || undefined}
      class={cn(
        "cn-radio-group-item cn-radio-group-indicator-icon group/radio-group-item peer relative aspect-square shrink-0 appearance-none border outline-none before:hidden after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-50 data-checked:before:block",
        look,
      )}
    />
  );
}
