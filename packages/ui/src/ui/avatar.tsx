import imageStatus from "../behaviours/image-status.client";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { styleText } from "../lib/style";
import { type Attributes, Part, type Render } from "../lib/slot";

export type ImageLoadingStatus = "loading" | "loaded" | "error";

declare global {
  namespace JSX {
    interface HandlerEvents {
      onLoadingStatusChange: CustomEvent<ImageLoadingStatus>;
    }
  }
}

export function Avatar({ class: look, size = "default", render, children, ...props }: Props<"span"> & { size?: "default" | "sm" | "lg"; render?: Render }) {
  const own = cn(
    "cn-avatar group/avatar relative flex shrink-0 select-none after:absolute after:inset-0 after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten",
    look,
  );
  return render ? (
    <Part render={render} attributes={{ "data-slot": "avatar", "data-size": size, use: imageStatus, ...props, class: own } as Attributes}>
      {children}
    </Part>
  ) : (
    <span data-slot="avatar" use={imageStatus} {...props} class={own} data-size={size}>
      {children}
    </span>
  );
}

export type AvatarImageProps = Props<"img"> & {
  onLoadingStatusChange?: JSX.Handler<CustomEvent<ImageLoadingStatus>, HTMLImageElement>;
  render?: Render;
};

const picture = "cn-avatar-image absolute inset-0 aspect-square size-full object-cover text-transparent data-[status=error]:invisible data-[status=loading]:invisible";

export function AvatarImage({ class: look, render, ...props }: AvatarImageProps) {
  return render ? (
    <Part render={render} attributes={{ "data-slot": "avatar-image", class: cn(picture, look), ...(props as Attributes) }} />
  ) : (
    <img data-slot="avatar-image" class={cn(picture, look)} {...props} />
  );
}

const fallback =
  "cn-avatar-fallback flex size-full items-center justify-center text-sm group-data-[size=sm]/avatar:text-xs group-has-data-[status=loaded]/avatar:hidden data-delay:not-data-ready:[animation:appear_var(--delay)_steps(1)]";

export function AvatarFallback({ class: look, delay = null, style, render, children, ...props }: Props<"span"> & { delay?: number | null; render?: Render }) {
  const own = `${styleText(style)}${delay === null ? "" : `--delay:${delay}ms`}`;
  return render ? (
    <Part render={render} attributes={{ "data-slot": "avatar-fallback", class: cn(fallback, look), ...(props as Attributes), "data-delay": delay ?? undefined, style: own }}>
      {children}
    </Part>
  ) : (
    <span data-slot="avatar-fallback" class={cn(fallback, look)} {...props} data-delay={delay} style={own}>
      {children}
    </span>
  );
}

export function AvatarBadge({ class: look, ...props }: Props<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      class={cn(
        "cn-avatar-badge absolute end-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-blend-color ring-2 select-none",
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
      class={cn("cn-avatar-group group/avatar-group flex -space-x-2 [&>[data-slot]]:last:me-0 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background", look)}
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
