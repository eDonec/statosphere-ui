import { changing, type ChangeDetails } from "../lib/change";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { submitUnchecked } from "../lib/unchecked";

const base =
  "cn-switch cn-switch-thumb peer group/switch relative inline-flex appearance-none items-center transition-all outline-none before:pointer-events-none before:block before:ring-0 before:transition-transform after:absolute after:-inset-x-3 after:-inset-y-2 data-disabled:cursor-not-allowed data-disabled:opacity-50";

export type SwitchProps = Omit<Props<"input">, "checked" | "type" | "size" | "children" | "readonly" | "onClick" | "onKeyDown"> & {
  size?: "sm" | "default";
  checked?: boolean | null;
  defaultChecked?: boolean;
  readOnly?: boolean;
  uncheckedValue?: string | null;
  onClick?: (event: MouseEvent) => void;
  onKeyDown?: (event: KeyboardEvent) => void;
  onCheckedChange?: (checked: boolean, details: ChangeDetails) => void;
};

export function Switch({
  class: look,
  size = "default",
  checked = null,
  defaultChecked = false,
  readOnly = false,
  uncheckedValue = null,
  onClick,
  onKeyDown,
  onCheckedChange,
  ...props
}: SwitchProps) {
  const box = $ref<HTMLInputElement>();
  let on = $state(checked ?? defaultChecked);

  $effect(() => {
    if (checked !== null) on = checked;
  });
  $effect(() => {
    if (uncheckedValue !== null) return submitUnchecked(box, uncheckedValue);
  });

  return (
    <input
      type="checkbox"
      role="switch"
      data-slot="switch"
      data-size={size}
      {...props}
      ref={box}
      aria-readonly={readOnly || undefined}
      class={cn(base, look)}
      checked={on}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key !== "Enter" || event.defaultPrevented) return;
        event.preventDefault();
        box.click();
      }}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const next = box.checked;
        const details = changing(event);
        if (!readOnly) onCheckedChange?.(next, details);
        if (readOnly || details.isCanceled || (checked !== null && checked !== next)) event.preventDefault();
        else on = next;
      }}
    />
  );
}
