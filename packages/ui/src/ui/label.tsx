import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { Slot } from "../lib/slot";
import { styled } from "../lib/style";

export function Label({ class: look, children, style, ...props }: Props<"label">) {
  const slot = $use(Slot);
  return (
    <label
      data-slot="label"
      {...slot?.attributes}
      {...props}
      style={slot?.attributes.style ? styled(slot.attributes.style, style) : style}
      class={cn(
        "cn-label flex items-center select-none group-data-[disabled=true]:pointer-events-none peer-disabled:cursor-not-allowed",
        slot?.attributes.class,
        look,
      )}
    >
      <Slot.Provider value={null}>{children ?? slot?.children}</Slot.Provider>
    </label>
  );
}
