import { cn } from "../lib/cn";
import type { Props } from "../lib/props";

import { Icon } from "../icons/icon";

type NativeSelectProps = Omit<Props<"select">, "size"> & {
  size?: "sm" | "default";
};

export function NativeSelect({ class: look, size = "default", ...props }: NativeSelectProps) {
  return (
    <div
      class={cn("cn-native-select-wrapper group/native-select relative w-fit has-[select:disabled]:opacity-50", look)}
      data-slot="native-select-wrapper"
      data-size={size}
    >
      <select
        data-slot="native-select"
        data-size={size}
        class="cn-native-select outline-none disabled:pointer-events-none disabled:cursor-not-allowed"
        {...props}
      />
      <Icon
        lucide="ChevronDownIcon"
        tabler="IconSelector"
        hugeicons="UnfoldMoreIcon"
        phosphor="CaretDownIcon"
        remixicon="RiArrowDownSLine"
        class="cn-native-select-icon pointer-events-none absolute select-none"
        aria-hidden="true"
        data-slot="native-select-icon"
      />
    </div>
  );
}

export function NativeSelectOption({ class: look, ...props }: Props<"option">) {
  return <option data-slot="native-select-option" class={cn("bg-[Canvas] text-[CanvasText]", look)} {...props} />;
}

export function NativeSelectOptGroup({ class: look, ...props }: Props<"optgroup">) {
  return <optgroup data-slot="native-select-optgroup" class={cn("bg-[Canvas] text-[CanvasText]", look)} {...props} />;
}
