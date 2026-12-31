import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import { pushBadge } from "../lib/otp-badge";
import type { Props } from "../lib/props";

export const REGEXP_ONLY_DIGITS = "^\\d+$";
export const REGEXP_ONLY_CHARS = "^[a-zA-Z]+$";
export const REGEXP_ONLY_DIGITS_AND_CHARS = "^[a-zA-Z0-9]+$";

const takesMore = (pattern: string, length: number): boolean => {
  const taken = new RegExp(pattern);
  return Array.from({ length }, (_, at) => "0".repeat(at)).some((start) => [..." -abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"].some((char) => taken.test(start + char)));
};

const Code = $context<{ value: string }>({ value: "" });

const aligned = { left: "text-left", center: "text-center", right: "text-right" };

export type InputOTPProps = Omit<Props<"input">, "value" | "maxlength" | "pattern" | "placeholder" | "onChange" | "onInput" | "onFocus" | "onBlur" | "onPaste" | "type"> & {
  containerClassName?: string;
  maxLength: number;
  value?: string | null;
  defaultValue?: string;
  pattern?: string | RegExp;
  placeholder?: string;
  textAlign?: keyof typeof aligned;
  pushPasswordManagerStrategy?: "increase-width" | "none";
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  onFocus?: (event: FocusEvent) => void;
  onBlur?: (event: FocusEvent) => void;
  onPaste?: (event: ClipboardEvent) => void;
};

export function InputOTP({
  class: look,
  containerClassName,
  maxLength,
  value = null,
  defaultValue = "",
  pattern = "",
  placeholder = "",
  textAlign = "left",
  pushPasswordManagerStrategy = "increase-width",
  onChange,
  onComplete,
  onFocus,
  onBlur,
  onPaste,
  children,
  ...props
}: InputOTPProps) {
  const box = $ref<HTMLDivElement>();
  const input = $ref<HTMLInputElement>();
  const allowed = typeof pattern === "string" ? pattern : pattern.source;
  let first = $state(value ?? defaultValue);
  let text = $state(value ?? defaultValue);
  let last = $state(value ?? defaultValue);
  let focused = $state(false);
  let start = $state(-1);
  let end = $state(-1);

  function select() {
    if (document.activeElement !== input) {
      start = end = -1;
      return;
    }
    let from = input.selectionStart ?? 0;
    let to = input.selectionEnd ?? 0;
    const { length } = input.value;
    if (length && from === to && !(from === length && length < maxLength)) {
      const back = from === maxLength || (from > 0 && from < end && !(start === end && start < maxLength));
      if (from === 0 || from === maxLength || length > 1) {
        if (back) from -= 1;
        to = from + 1;
        input.setSelectionRange(from, to, back ? "backward" : "forward");
      }
    }
    start = from;
    end = to;
  }

  function change(next: string): boolean {
    if (next && allowed && !new RegExp(allowed).test(next)) return false;
    if (next !== text) onChange?.(next);
    if (value !== null && value !== next) return false;
    text = next;
    return true;
  }

  function keep(next: string, at: number) {
    if (change(next)) return;
    input.value = text;
    input.setSelectionRange(at, at + (text.length === maxLength ? 1 : 0));
  }

  $effect(() => {
    if (value !== null) text = value;
  });
  $effect(() => {
    if (text !== last) {
      if (last.length < maxLength && text.length === maxLength) onComplete?.(text);
      last = text;
    }
  });
  $effect(() => {
    for (const slot of box.querySelectorAll<HTMLElement>("[data-slot=input-otp-slot]")) {
      const index = Number(slot.dataset.index);
      const char = text.at(index) ?? (text ? "" : (placeholder.at(index) ?? ""));
      const active = focused && (start === end ? index === start : index >= start && index < end);
      const place = slot.querySelector("span") ?? slot;
      if (place.firstChild?.nodeType !== 3) place.prepend("");
      place.firstChild!.nodeValue = char;
      slot.dataset.active = String(active);
      slot.toggleAttribute("data-caret", active && text.at(index) === undefined);
    }
  });
  $effect(() => {
    if (document.activeElement === input) focused = true;
    select();
    input.addEventListener("keydown", select);
    document.addEventListener("selectionchange", select);
    return () => {
      input.removeEventListener("keydown", select);
      document.removeEventListener("selectionchange", select);
    };
  });
  $effect(() => {
    if (focused && pushPasswordManagerStrategy !== "none") return pushBadge(box, input);
  });

  return (
    <div
      ref={box}
      data-input-otp-container
      translate="no"
      class={cn("cn-input-otp pointer-events-none relative flex cursor-text items-center select-none has-disabled:cursor-default has-disabled:opacity-50", containerClassName)}
    >
      <Code.Provider value={{ value: first }}>{children}</Code.Provider>
      <div class="[container-type:size] pointer-events-none absolute inset-0">
        <input
          autocomplete="one-time-code"
          inputmode={allowed && takesMore(allowed, maxLength) ? "text" : "numeric"}
          spellcheck={false}
          data-slot="input-otp"
          data-input-otp
          {...props}
          ref={input}
          type="text"
          value={text}
          maxlength={maxLength}
          pattern={allowed || undefined}
          aria-placeholder={placeholder || undefined}
          data-input-otp-placeholder-shown={text === ""}
          data-input-otp-mss={start < 0 ? null : start}
          data-input-otp-mse={end < 0 ? null : end}
          class={cn(
            "cn-input-otp-input disabled:cursor-not-allowed",
            "pointer-events-auto absolute inset-0 flex size-full border-0 bg-transparent font-mono text-[100cqh] leading-none tracking-[-.5em] text-transparent tabular-nums caret-transparent shadow-none outline-none selection:bg-transparent selection:text-transparent autofill:opacity-0 supports-[-webkit-touch-callout:none]:tracking-[-.6em]",
            "noscript:rounded-md noscript:border noscript:border-input noscript:bg-background noscript:text-center noscript:text-base noscript:tracking-[.25em] noscript:text-foreground noscript:caret-foreground",
            aligned[textAlign],
            look,
          )}
          onInput={() => {
            keep(input.value.slice(0, maxLength), start < 0 ? 0 : start);
            select();
          }}
          onPaste={(event) => {
            onPaste?.(event);
            if (event.defaultPrevented) return;
            event.preventDefault();
            const now = input.value;
            const next = (now.slice(0, input.selectionStart ?? 0) + (event.clipboardData?.getData("text/plain") ?? "") + now.slice(input.selectionEnd ?? 0)).slice(0, maxLength);
            if (!change(next)) return;
            input.value = next;
            input.setSelectionRange(Math.min(next.length, maxLength - 1), next.length);
            select();
          }}
          onFocus={(event) => {
            input.setSelectionRange(Math.min(input.value.length, maxLength - 1), input.value.length);
            focused = true;
            select();
            onFocus?.(event);
          }}
          onBlur={(event) => {
            focused = false;
            select();
            onBlur?.(event);
          }}
        />
      </div>
    </div>
  );
}

export function InputOTPGroup({ class: look, ...props }: Props<"div">) {
  return <div data-slot="input-otp-group" class={cn("cn-input-otp-group flex items-center", look)} {...props} />;
}

export function InputOTPSlot({ index, class: look, ...props }: Omit<Props<"div">, "children"> & { index: number }) {
  const { value } = $use(Code);
  return (
    <div
      data-slot="input-otp-slot"
      data-index={index}
      data-active="false"
      class={cn("cn-input-otp-slot group/input-otp-slot relative flex items-center justify-center data-[active=true]:z-10", look)}
      {...props}
    >
      {value?.[index] ?? ""}
      <div class="cn-input-otp-caret pointer-events-none absolute inset-0 hidden items-center justify-center group-data-caret/input-otp-slot:flex">
        <div class="cn-input-otp-caret-line" />
      </div>
    </div>
  );
}

export function InputOTPSeparator(props: Omit<Props<"div">, "children">) {
  return (
    <div data-slot="input-otp-separator" class="cn-input-otp-separator flex items-center" role="separator" {...props}>
      <Icon lucide="MinusIcon" tabler="IconMinus" hugeicons="MinusSignIcon" phosphor="MinusIcon" remixicon="RiSubtractLine" />
    </div>
  );
}
