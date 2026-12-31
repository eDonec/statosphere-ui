import { Switch as SwitchPrimitive } from "@base-ui/react/switch";

export function Switch({ className, size = "default", ...props }: SwitchPrimitive.Root.Props & { size?: "sm" | "default" }) {
  return <SwitchPrimitive.Root data-slot="switch" data-size={size} className={className} {...props} />;
}

export function Thumb({ ...props }: Pick<SwitchPrimitive.Thumb.Props, "render">) {
  return <SwitchPrimitive.Thumb data-slot="switch-thumb" {...props} />;
}
