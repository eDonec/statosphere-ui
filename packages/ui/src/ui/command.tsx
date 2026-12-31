import type { Children } from "statosphere";
import command from "../behaviours/command.client";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import type { CommandFilter } from "../lib/command";
import { FilterCommand } from "../lib/filter-by";
import type { Props } from "../lib/props";
import { Dialog, DialogContent, DialogDescription, DialogHeader, type DialogProps, DialogTitle } from "./dialog";
import { InputGroup, InputGroupAddon } from "./input-group";

const Root = $context<{ id: string; label: string | undefined }>();

export type CommandProps = Props<"div"> & {
  label?: string;
  shouldFilter?: boolean;
  filter?: CommandFilter;
  defaultValue?: string;
  value?: string | null;
  onValueChange?: (value: string, event: Event) => void;
  loop?: boolean;
  disablePointerSelection?: boolean;
  vimBindings?: boolean;
};

export function Command({
  class: look,
  label,
  shouldFilter = true,
  filter,
  defaultValue = "",
  value = null,
  onValueChange,
  loop = false,
  disablePointerSelection = false,
  vimBindings = true,
  children,
  ...props
}: CommandProps) {
  const id = $id();
  return (
    <div
      data-slot="command"
      tabindex={-1}
      class={cn("cn-command flex size-full flex-col overflow-hidden", look)}
      {...props}
      data-value={(value ?? defaultValue).trim()}
      data-controlled={value !== null || undefined}
      onCommandChange={(event) => {
        onValueChange?.(event.detail.value, event);
      }}
    >
      <label
        id={`${id}-label`}
        for={`${id}-input`}
        hidden={!label}
        class="sr-only"
        use={command.with({ id, filter: shouldFilter, loop, still: disablePointerSelection, vim: vimBindings })}
      >
        {label}
      </label>
      {filter && <FilterCommand filter={filter} />}
      <Root.Provider value={{ id, label }}>{children}</Root.Provider>
    </div>
  );
}

export type CommandDialogProps = Omit<DialogProps, "children"> & { children?: Children; title?: string; description?: string; class?: string; showCloseButton?: boolean };

export function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  class: look,
  showCloseButton = false,
  ...props
}: CommandDialogProps) {
  return (
    <Dialog {...props}>
      <DialogContent class={cn("cn-command-dialog top-1/3 translate-y-0 overflow-hidden p-0", look)} showCloseButton={showCloseButton}>
        <DialogHeader class="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export type CommandInputProps = Omit<Props<"input">, "value"> & { value?: string | null; onValueChange?: (value: string, event: Event) => void };

export function CommandInput({ class: look, value = null, onValueChange, onInput, ...props }: CommandInputProps) {
  const { id, label } = $use(Root);
  return (
    <div data-slot="command-input-wrapper" class="cn-command-input-wrapper">
      <InputGroup class="cn-command-input-group">
        <input
          class={cn("cn-command-input outline-hidden disabled:cursor-not-allowed disabled:opacity-50", look)}
          {...props}
          id={`${id}-input`}
          data-slot="command-input"
          type="text"
          role="combobox"
          autocomplete="off"
          autocorrect="off"
          spellcheck={false}
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-labelledby={label ? `${id}-label` : undefined}
          value={value ?? ""}
          data-search={value}
          onInput={(event) => {
            onInput?.(event);
            onValueChange?.(event.currentTarget.value, event);
          }}
        />
        <InputGroupAddon>
          <Icon
            lucide="SearchIcon"
            tabler="IconSearch"
            hugeicons="SearchIcon"
            phosphor="MagnifyingGlassIcon"
            remixicon="RiSearchLine"
            class="cn-command-input-icon"
          />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

export function CommandList({ class: look, label = "Suggestions", children, ...props }: Props<"div"> & { label?: string }) {
  const { id } = $use(Root);
  return (
    <div
      data-slot="command-list"
      class={cn("cn-command-list overflow-x-hidden overflow-y-auto", look)}
      {...props}
      id={`${id}-list`}
      role="listbox"
      tabindex={-1}
      aria-label={label}
    >
      <div class="flex flex-col">{children}</div>
    </div>
  );
}

export function CommandEmpty({ class: look, ...props }: Props<"div">) {
  return <div data-slot="command-empty" role="presentation" hidden class={cn("cn-command-empty", look)} {...props} />;
}

export function CommandLoading({ class: look, progress, label = "Loading...", children, ...props }: Props<"div"> & { progress?: number; label?: string }) {
  return (
    <div
      data-slot="command-loading"
      role="progressbar"
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      class={cn("cn-command-loading", look)}
      {...props}
    >
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

export type CommandGroupProps = Props<"div"> & { heading?: Children; value?: string; forceMount?: boolean };

export function CommandGroup({ class: look, heading, value, forceMount, children, ...props }: CommandGroupProps) {
  const id = $id();
  return (
    <div
      data-slot="command-group"
      role="presentation"
      class={cn("cn-command-group", look)}
      {...props}
      data-value={value?.trim()}
      data-force-mount={forceMount || undefined}
    >
      {heading && (
        <div data-slot="command-group-heading" aria-hidden="true" id={id}>
          {heading}
        </div>
      )}
      <div class="flex flex-col" role="group" aria-labelledby={heading ? id : undefined}>
        {children}
      </div>
    </div>
  );
}

export function CommandSeparator({ class: look, alwaysRender, ...props }: Props<"div"> & { alwaysRender?: boolean }) {
  return (
    <div data-slot="command-separator" role="separator" class={cn("cn-command-separator", look)} {...props} data-always-render={alwaysRender || undefined} />
  );
}

export type CommandItemProps = Omit<Props<"div">, "onSelect"> & {
  value?: string;
  keywords?: string[];
  disabled?: boolean;
  forceMount?: boolean;
  onSelect?: (value: string, event: Event) => void;
};

export function CommandItem({ class: look, value, keywords, disabled = false, forceMount, onSelect, children, ...props }: CommandItemProps) {
  return (
    <div
      data-slot="command-item"
      class={cn(
        "cn-command-item group/command-item aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        look,
      )}
      {...props}
      role="option"
      data-value={value?.trim()}
      data-keywords={keywords?.join("\n")}
      data-force-mount={forceMount || undefined}
      aria-disabled={disabled || undefined}
      aria-selected="false"
      onCommandSelect={(event) => {
        onSelect?.(event.detail.value, event);
      }}
    >
      {children}
      <Icon
        lucide="CheckIcon"
        tabler="IconCheck"
        hugeicons="Tick02Icon"
        phosphor="CheckIcon"
        remixicon="RiCheckLine"
        class="cn-command-item-indicator ms-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-checked/command-item:opacity-100"
      />
    </div>
  );
}

export function CommandShortcut({ class: look, ...props }: Props<"span">) {
  return <span data-slot="command-shortcut" class={cn("cn-command-shortcut", look)} {...props} />;
}
