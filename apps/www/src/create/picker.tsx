import { Menu09Icon, SquareLock01Icon, SquareUnlock01Icon } from "@statosphere/ui/icons/hugeicons";
import { CheckIcon } from "@statosphere/ui/icons/lucide";
import { MenuGroup, MenuItem, type MenuItemProps, MenuLabel, MenuPopup, MenuRoot, MenuTrigger } from "@statosphere/ui/lib/menu";
import type { Children } from "statosphere";

const PickerId = $context<{ label: string }>({ label: "" });

const trigger =
  "relative w-36 shrink-0 touch-manipulation rounded-xl p-3 ring-1 ring-foreground/10 select-none hover:bg-muted focus-visible:ring-foreground/50 focus-visible:outline-none disabled:opacity-50 data-popup-open:bg-muted md:w-full md:rounded-lg md:px-2.5 md:py-2";
const popup =
  "isolate z-50 no-scrollbar max-h-(--available-height) w-[calc(var(--available-width)-(--spacing(6)))] min-w-32 origin-(--transform-origin) translate-y-2 overflow-x-hidden overflow-y-auto rounded-xl border-0 bg-neutral-950/80 p-1.5 text-neutral-100 ring-1 ring-neutral-950/80 backdrop-blur-xl outline-none md:w-52 dark:bg-neutral-800/90 dark:ring-neutral-700/50 data-closed:overflow-hidden";
const onCard =
  "max-md:w-[calc(100vw-34px)] max-md:[position-anchor:--customizer]! max-md:mb-5 max-md:mx-0! max-md:[--along:span-all]! max-md:[--area:top]! max-md:[align-self:auto] max-md:[justify-self:anchor-center]";
const item =
  "relative flex cursor-default items-center gap-2 rounded-lg py-1.5 text-sm font-medium outline-hidden select-none **:text-neutral-100 focus:bg-neutral-600 focus:text-neutral-100 focus:**:text-neutral-100 dark:focus:bg-neutral-700/80 pointer-coarse:gap-3 pointer-coarse:py-2.5 pointer-coarse:ps-3 pointer-coarse:text-base data-disabled:pointer-events-none data-disabled:opacity-50";

export const Picker = ({ label, part, shown, swatch, height, class: look, children }: { label: string; part?: string; shown: string; swatch: JSX.Element; height?: string; class?: string; children: Children }) => (
  <div class={["group/picker relative", look]} data-picker>
    <MenuRoot>
      <MenuTrigger data-slot="dropdown-menu-trigger" class={trigger}>
        <span class="flex flex-col justify-start text-start">
          <span class="text-xs text-muted-foreground">{label}</span>
          <span data-shown class="line-clamp-1 h-5 max-w-[80%] truncate text-sm font-medium text-foreground in-data-waiting:invisible">
            {shown}
          </span>
        </span>
        <span data-swatch class="in-data-waiting:invisible pointer-events-none absolute top-1/2 end-4 flex size-4 -translate-y-1/2 items-center justify-center text-base text-foreground select-none md:end-2.5">
          {swatch}
        </span>
      </MenuTrigger>
      <MenuPopup data-slot="dropdown-menu-content" side="right" align="start" sideOffset={20} class={`${popup} ${onCard} ${height ?? ""}`}>
        <PickerId.Provider value={{ label }}>{children}</PickerId.Provider>
      </MenuPopup>
    </MenuRoot>
    {part ? <LockButton part={part} label={label} /> : null}
  </div>
);

export const Choices = ({ field, label, children }: { field: string; label?: string; children: Children }) => {
  const picker = $use(PickerId);
  return label ? (
    <MenuGroup data-slot="dropdown-menu-radio-group" data-field={field}>
      <MenuLabel data-slot="dropdown-menu-label" class="px-2 py-1.5 text-xs font-medium text-neutral-400">
        {label}
      </MenuLabel>
      {children}
    </MenuGroup>
  ) : (
    <div role="group" aria-label={picker.label} data-slot="dropdown-menu-radio-group" data-field={field}>
      {children}
    </div>
  );
};

export const PickerLabel = ({ children }: { children: string }) => (
  <div role="presentation" data-slot="dropdown-menu-label" class="px-2 py-1.5 text-xs font-medium text-neutral-400">
    {children}
  </div>
);

export const Choice = ({ value, look, children }: { value: string; look?: string | undefined; children: string }) => (
  <MenuItem data-slot="dropdown-menu-radio-item" role="menuitemradio" aria-checked="false" closeOnClick={false} data-value={value} data-look={look} class={`${item} ps-2 pe-8`}>
    <span class="pointer-events-none absolute end-2 hidden items-center justify-center in-aria-checked:flex">
      <CheckIcon class="size-4 pointer-coarse:size-5" />
    </span>
    <span data-label>{children}</span>
  </MenuItem>
);

export const PickerSeparator = () => <div role="separator" data-slot="dropdown-menu-separator" class="-mx-1.5 my-1.5 h-px bg-neutral-600 dark:bg-neutral-700" />;

const LockButton = ({ part, label }: { part: string; label: string }) => (
  <button
    type="button"
    title="Lock"
    aria-label={`Lock ${label}`}
    aria-pressed="false"
    data-lock={part}
    class="group/lock absolute top-1/2 end-8 flex size-4 -translate-y-1/2 cursor-pointer items-center justify-center rounded opacity-0 ring-foreground/60 transition-opacity outline-none group-focus-within/picker:opacity-100 group-hover/picker:opacity-100 focus:opacity-100 focus-visible:ring-1 aria-pressed:opacity-100 pointer-coarse:hidden"
  >
    <SquareLock01Icon class="hidden size-5 text-foreground group-aria-pressed/lock:block" />
    <SquareUnlock01Icon class="size-5 text-foreground group-aria-pressed/lock:hidden" />
  </button>
);

export const Action = ({ keys, mac, children, ...props }: MenuItemProps & { keys: string; mac?: string }) => (
  <MenuItem data-slot="dropdown-menu-item" class={`group/dropdown-menu-item px-2 ${item}`} {...props}>
    {children}
    <span data-slot="dropdown-menu-shortcut" data-mac={mac} class="ml-auto text-xs tracking-widest text-neutral-400! group-focus/dropdown-menu-item:text-neutral-100">
      {keys}
    </span>
  </MenuItem>
);

export const MainMenu = ({ children }: { children: Children }) => (
  <MenuRoot>
    <MenuTrigger data-slot="dropdown-menu-trigger" class={`${trigger} flex items-center justify-between gap-2 rounded-lg px-1.75 focus-visible:ring-1`}>
      <span class="font-medium">Menu</span>
      <Menu09Icon class="size-5" />
    </MenuTrigger>
    <MenuPopup data-slot="dropdown-menu-content" side="right" align="start" sideOffset={20} alignOffset={-8} class={popup}>
      {children}
    </MenuPopup>
  </MenuRoot>
);
