import { Slot } from "statosphere";
import copy from "../behaviours/copy.client";
import copyAsButton from "../behaviours/copy-as-button.client";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { variants, type VariantProps } from "../lib/variants";
import { type ButtonProps, buttonVariants } from "./button";

const looks = {
  variant: {
    default: "cn-code-block-variant-default",
    destructive: "cn-code-block-variant-destructive",
  },
};

const lineLooks = {
  variant: {
    default: "cn-code-block-line-variant-default",
    added: "cn-code-block-line-variant-added",
    removed: "cn-code-block-line-variant-removed",
    highlighted: "cn-code-block-line-variant-highlighted",
  },
};

const base = "cn-code-block group/code-block relative flex w-full min-w-0 flex-col overflow-hidden";
const lineBase =
  "cn-code-block-line relative block min-h-lh after:absolute after:top-0 after:select-none in-data-numbered:col-span-2 in-data-numbered:grid in-data-numbered:grid-cols-subgrid in-data-numbered:[counter-increment:line] in-data-numbered:before:content-[counter(line)] in-data-numbered:before:select-none in-data-numbered:supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_'']";

export const codeBlockVariants = variants(base, { variants: looks, defaults: { variant: "default" } });

export const codeBlockLineVariants = variants(lineBase, { variants: lineLooks, defaults: { variant: "default" } });

export function CodeBlock({
  class: look,
  variant = "default",
  size = "default",
  ...props
}: Props<"div"> & VariantProps<typeof codeBlockVariants> & { size?: "default" | "sm" }) {
  const own = cn(base, look);
  return (
    <div
      data-slot="code-block"
      data-size={size}
      {...props}
      data-variant={variant}
      class={`${own} ${looks.variant[variant]}`}
    />
  );
}

export function CodeBlockHeader({ class: look, ...props }: Props<"div">) {
  return (
    <div
      data-slot="code-block-header"
      class={cn(
        "cn-code-block-header flex min-w-0 shrink-0 items-center *:has-[>[data-slot=code-block-title]]:min-w-0",
        look,
      )}
      {...props}
    />
  );
}

export function CodeBlockTitle({ class: look, ...props }: Props<"div">) {
  return (
    <div
      data-slot="code-block-title"
      class={cn(
        "cn-code-block-title min-w-0 truncate [&_svg]:pointer-events-none [&_svg]:inline-block [&_svg]:align-middle",
        look,
      )}
      {...props}
    />
  );
}

export function CodeBlockActions({ class: look, ...props }: Props<"div">) {
  return (
    <div
      data-slot="code-block-actions"
      class={cn(
        "cn-code-block-actions ms-auto flex shrink-0 items-center [[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:z-10 [[data-slot=code-block]>&]:opacity-0 [[data-slot=code-block]>&]:transition-opacity [[data-slot=code-block]>&]:group-focus-within/code-block:opacity-100 [[data-slot=code-block]>&]:group-hover/code-block:opacity-100 [[data-slot=code-block]>&]:pointer-coarse:opacity-100",
        look,
      )}
      {...props}
    />
  );
}

export function CodeBlockCopyButton({
  class: look,
  variant = "ghost",
  size = "icon-xs",
  value,
  nativeButton = true,
  disabled,
  render,
  type,
  ...props
}: ButtonProps & { value: string }) {
  return (
    <span class="contents">
      <Slot
        of={render ?? <button />}
        type={type ?? (nativeButton ? "button" : undefined)}
        data-slot="code-block-copy-button"
        aria-label="Copy"
        role={nativeButton ? undefined : "button"}
        tabindex={nativeButton ? undefined : disabled ? -1 : 0}
        class={buttonVariants({ variant, size, class: ["cn-code-block-copy-button", look] })}
        use={nativeButton ? copy : copyAsButton}
        {...props}
        value={nativeButton ? value : undefined}
        data-value={nativeButton ? undefined : value}
        aria-disabled={!nativeButton && disabled ? "true" : undefined}
        data-disabled={!nativeButton && disabled ? "" : undefined}
        disabled={nativeButton && disabled}
      >
        <Icon
          class="not-in-data-copied:hidden"
          lucide="CheckIcon"
          tabler="IconCheck"
          hugeicons="Tick02Icon"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
        />
        <Icon
          class="in-data-copied:hidden"
          lucide="CopyIcon"
          tabler="IconCopy"
          hugeicons="Copy01Icon"
          phosphor="CopyIcon"
          remixicon="RiFileCopyLine"
        />
      </Slot>
      <span aria-live="polite" class="sr-only"></span>
    </span>
  );
}

export function CodeBlockContent({
  class: look,
  children,
  wrap = false,
  lineNumbers = false,
  startLine = 1,
  ...props
}: Props<"pre"> & { wrap?: boolean; lineNumbers?: boolean; startLine?: number }) {
  return (
    <pre
      data-slot="code-block-content"
      dir="ltr"
      tabindex={0}
      class={cn(
        "cn-code-block-content min-h-0 min-w-0 scroll-fade-x scrollbar-thin overflow-auto text-start font-mono outline-none data-wrap:scroll-fade-y data-wrap:wrap-break-word data-wrap:whitespace-pre-wrap",
        look,
      )}
      {...props}
      data-wrap={wrap || undefined}
      data-numbered={lineNumbers || undefined}
    >
      <code
        data-slot="code-block-code"
        style={lineNumbers ? `counter-reset: line ${startLine - 1}` : undefined}
        class="cn-code-block-code grid min-h-lh min-w-max content-start in-data-numbered:grid-cols-[auto_1fr] in-data-wrap:min-w-0"
      >
        {lineNumbers && typeof children === "string"
          ? children
              .replace(/\n$/, "")
              .split("\n")
              .map((line) => <CodeBlockLine>{line}</CodeBlockLine>)
          : children}
      </code>
    </pre>
  );
}

export function CodeBlockLine({
  class: look,
  variant = "default",
  children,
  ...props
}: Props<"span"> & VariantProps<typeof codeBlockLineVariants>) {
  const own = cn(lineBase, look);
  return (
    <span data-slot="code-block-line" {...props} data-variant={variant} class={`${own} ${lineLooks.variant[variant]}`}>
      <span data-slot="code-block-line-content" class="min-w-0">
        {children}
        {"\n"}
      </span>
    </span>
  );
}

export function CodeBlockFooter({ class: look, ...props }: Props<"div">) {
  return (
    <div
      data-slot="code-block-footer"
      class={cn("cn-code-block-footer flex min-w-0 shrink-0 items-center", look)}
      {...props}
    />
  );
}
