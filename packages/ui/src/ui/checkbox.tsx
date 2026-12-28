import { changing, type ChangeDetails } from "../lib/change";
import { cn } from "../lib/cn";
import { IconLibrary } from "../lib/icon-library";
import type { Props } from "../lib/props";
import { submitUnchecked } from "../lib/unchecked";

const base =
  "cn-checkbox cn-checkbox-indicator peer relative shrink-0 appearance-none outline-none before:hidden before:bg-current after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-50 data-checked:before:block data-indeterminate:before:block";

const marks = {
  lucide: "cn-check-lucide",
  tabler: "cn-check-tabler",
  hugeicons: "cn-check-hugeicons",
  phosphor: "cn-check-phosphor",
  remixicon: "cn-check-remixicon",
};

export type CheckboxProps = Omit<Props<"input">, "checked" | "type" | "children" | "readonly" | "onClick"> & {
  checked?: boolean | null;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  readOnly?: boolean;
  uncheckedValue?: string | null;
  onClick?: (event: MouseEvent) => void;
  onCheckedChange?: (checked: boolean, details: ChangeDetails) => void;
};

export function Checkbox({
  class: look,
  checked = null,
  defaultChecked = false,
  indeterminate = false,
  readOnly = false,
  uncheckedValue = null,
  onClick,
  onCheckedChange,
  ...props
}: CheckboxProps) {
  const library = $use(IconLibrary);
  const box = $ref<HTMLInputElement>();
  let on = $state(checked ?? defaultChecked);

  $effect(() => {
    if (checked !== null) on = checked;
  });
  $effect(() => {
    box.indeterminate = indeterminate;
  });
  $effect(() => {
    if (uncheckedValue !== null) return submitUnchecked(box, uncheckedValue);
  });

  return (
    <input
      type="checkbox"
      role="checkbox"
      data-slot="checkbox"
      {...props}
      ref={box}
      aria-readonly={readOnly || undefined}
      data-indeterminate={indeterminate || undefined}
      class={cn(base, marks[library], look)}
      checked={on}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const next = box.checked;
        const details = changing(event);
        if (!readOnly) onCheckedChange?.(next, details);
        if (readOnly || details.isCanceled || (checked !== null && checked !== next)) event.preventDefault();
        else on = next;
        box.indeterminate = indeterminate;
      }}
    />
  );
}
