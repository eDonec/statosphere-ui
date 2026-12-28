import { changing, type ChangeDetails } from "../lib/change";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";

interface Shared {
  name: string;
  form: string | undefined;
  value: string | null;
  disabled: boolean;
  required: boolean;
}

const Group = $context<Shared | null>(null);

export type RadioGroupProps = Omit<Props<"div">, "onClick"> & {
  name?: string;
  form?: string;
  value?: string | null;
  defaultValue?: string | null;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  onClick?: (event: MouseEvent) => void;
  onValueChange?: (value: string, details: ChangeDetails) => void;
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
  onValueChange,
  children,
  ...props
}: RadioGroupProps) {
  const own = $id();
  const group = $ref<HTMLDivElement>();
  const shared = name ?? own;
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
    <div
      role="radiogroup"
      data-slot="radio-group"
      {...props}
      ref={group}
      aria-disabled={disabled || undefined}
      aria-readonly={readOnly || undefined}
      aria-required={required || undefined}
      class={cn("cn-radio-group w-full", look)}
      onClick={(event) => {
        onClick?.(event);
        const item = event.target as HTMLInputElement;
        if (event.defaultPrevented || item.name !== shared || item.type !== "radio" || item.value === last) return;
        const details = changing(event);
        const locked = readOnly || item.ariaReadOnly === "true";
        if (!locked) onValueChange?.(item.value, details);
        if (locked || details.isCanceled || (value !== null && value !== item.value)) event.preventDefault();
        else last = item.value;
      }}
    >
      <Group.Provider value={{ name: shared, form: form ?? (name === undefined && !required ? "" : undefined), value: value ?? defaultValue, disabled, required }}>
        {children}
      </Group.Provider>
    </div>
  );
}

export type RadioGroupItemProps = Omit<Props<"input">, "type" | "value" | "checked" | "children" | "readonly"> & { value: string; readOnly?: boolean };

export function RadioGroupItem({ class: look, value, disabled = false, readOnly = false, ...props }: RadioGroupItemProps) {
  const group = $use(Group);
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
      disabled={disabled || group?.disabled}
      data-disabled={disabled || undefined}
      aria-readonly={readOnly || undefined}
      class={cn(
        "cn-radio-group-item cn-radio-group-indicator-icon group/radio-group-item peer relative aspect-square shrink-0 appearance-none border outline-none before:hidden after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-50 data-checked:before:block",
        look,
      )}
    />
  );
}
