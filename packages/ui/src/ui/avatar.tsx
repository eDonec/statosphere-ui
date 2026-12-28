import imageStatus from "../behaviours/image-status.client";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";

export type ImageLoadingStatus = "loading" | "loaded" | "error";

declare global {
  namespace JSX {
    interface HandlerEvents {
      onLoadingStatusChange: CustomEvent<ImageLoadingStatus>;
    }
  }
}

export function Avatar({ class: look, size = "default", ...props }: Props<"span"> & { size?: "default" | "sm" | "lg" }) {
  return (
    <span
      data-slot="avatar"
      class={cn(
        "cn-avatar group/avatar relative flex shrink-0 select-none after:absolute after:inset-0 after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten",
        look,
      )}
      {...props}
      data-size={size}
    />
  );
}

export type AvatarImageProps = Props<"img"> & {
  onLoadingStatusChange?: JSX.Handler<CustomEvent<ImageLoadingStatus>, HTMLImageElement>;
};

export function AvatarImage({ class: look, ...props }: AvatarImageProps) {
  return (
    <img
      data-slot="avatar-image"
      class={cn(
        "cn-avatar-image absolute inset-0 aspect-square size-full object-cover text-transparent data-[status=error]:invisible data-[status=loading]:invisible",
        look,
      )}
      use={imageStatus}
      {...props}
    />
  );
}

export function AvatarFallback({
  class: look,
  delay,
  style,
  ...props
}: Omit<Props<"span">, "style"> & { delay?: number; style?: Record<string, string | number> }) {
  return (
    <span
      data-slot="avatar-fallback"
      class={cn(
        "cn-avatar-fallback flex size-full items-center justify-center text-sm group-data-[size=sm]/avatar:text-xs group-has-data-[status=loaded]/avatar:hidden data-delay:[transition:visibility_0s_var(--delay)] data-delay:starting:invisible",
        look,
      )}
      {...props}
      data-delay={delay}
      style={{ ...style, "--delay": delay === undefined ? undefined : `${delay}ms` }}
    />
  );
}

export function AvatarBadge({ class: look, ...props }: Props<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      class={cn(
        "cn-avatar-badge absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-blend-color ring-2 select-none",
        "group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden",
        "group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2",
        "group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2",
        look,
      )}
      {...props}
    />
  );
}

export function AvatarGroup({ class: look, ...props }: Props<"div">) {
  return (
    <div
      data-slot="avatar-group"
      class={cn("cn-avatar-group group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background", look)}
      {...props}
    />
  );
}

export function AvatarGroupCount({ class: look, ...props }: Props<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      class={cn("cn-avatar-group-count relative flex shrink-0 items-center justify-center ring-2 ring-background", "", look)}
      {...props}
    />
  );
}
