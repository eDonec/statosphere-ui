import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogTrigger } from "@statosphere/ui/alert-dialog";
import { Button } from "@statosphere/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@statosphere/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import type { MenuRootProps, MenuSubTriggerProps, MenuTriggerProps } from "@statosphere/ui/lib/menu";
import type { Children } from "statosphere";
import { Away } from "../away";
import { record } from "../record";

function Menu({ root, trigger, content, children }: { root?: MenuRootProps; trigger?: MenuTriggerProps; content?: Parameters<typeof DropdownMenuContent>[0]; children: Children }) {
  const away = $use(Away);
  const opener = (
    <DropdownMenuTrigger {...(away ? { handle: "test-menu" } : {})} render={<Button variant="outline" />} {...trigger}>
      Open
    </DropdownMenuTrigger>
  );
  return (
    <div>
      <button type="button">Before</button>
      {away && opener}
      <DropdownMenu {...root} {...(away ? { id: "test-menu" } : {})}>
        {!away && opener}
        <DropdownMenuContent class="w-40" {...content}>
          {children}
        </DropdownMenuContent>
      </DropdownMenu>
      <button type="button">After</button>
    </div>
  );
}

function Items({ names }: { names: string[] }) {
  return (
    <>
      {names.map((name) => (
        <DropdownMenuItem>{name}</DropdownMenuItem>
      ))}
    </>
  );
}

function Full({ sub, root }: { sub?: MenuSubTriggerProps; root?: MenuRootProps }) {
  return (
    <>
      <DropdownMenuGroup>
        <DropdownMenuLabel>Account</DropdownMenuLabel>
        <DropdownMenuItem>One</DropdownMenuItem>
        <DropdownMenuItem>Two</DropdownMenuItem>
        <DropdownMenuItem disabled>Three</DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuSub {...root}>
        <DropdownMenuSubTrigger {...sub}>Four</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem>Four a</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Four b</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Deep a</DropdownMenuItem>
              <DropdownMenuItem>Deep b</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuItem>Five</DropdownMenuItem>
    </>
  );
}

export const Basic = () => (
  <Menu>
    <Full />
  </Menu>
);
export const Rtl = () => (
  <div dir="rtl">
    <Menu>
      <Full />
    </Menu>
  </div>
);
export const NonModal = () => (
  <Menu root={{ modal: false }}>
    <Full />
  </Menu>
);
export const EscapeAll = () => (
  <Menu>
    <Full root={{ closeParentOnEsc: true }} />
  </Menu>
);
export const NoLoop = () => (
  <Menu root={{ loopFocus: false }}>
    <Full />
  </Menu>
);
export const NoHighlight = () => (
  <Menu root={{ highlightItemOnHover: false }}>
    <Full />
  </Menu>
);
export const Hover = () => (
  <Menu trigger={{ openOnHover: true, delay: 100 }}>
    <Full />
  </Menu>
);
export const HoverDelays = () => (
  <Menu trigger={{ openOnHover: true, delay: 0, closeDelay: 300 }}>
    <Full sub={{ delay: 0, closeDelay: 300 }} />
  </Menu>
);
export const ClickSub = () => (
  <Menu>
    <Full sub={{ openOnHover: false }} />
  </Menu>
);
export const DisabledTrigger = () => (
  <Menu trigger={{ disabled: true }}>
    <Full />
  </Menu>
);
export const DisabledSub = () => (
  <Menu>
    <Full sub={{ disabled: true }} />
  </Menu>
);
export const Hidden = () => (
  <Menu>
    <DropdownMenuItem style="display:none">Hidden</DropdownMenuItem>
    <Items names={["Two", "Three"]} />
  </Menu>
);
export const Letters = () => (
  <Menu>
    <Items names={["Aa", "Ba", "Bb", "Ca", "Cb", "Cd"]} />
  </Menu>
);
export const HiddenLetters = () => (
  <Menu>
    <DropdownMenuItem>Aa</DropdownMenuItem>
    <DropdownMenuItem style="display:none">Ba</DropdownMenuItem>
    <DropdownMenuItem>Bb</DropdownMenuItem>
  </Menu>
);
export const Diacritics = () => (
  <Menu>
    <Items names={["Aa", "ąa", "ąb", "ąc"]} />
  </Menu>
);
export const Numbers = () => (
  <Menu>
    <DropdownMenuItem onClick={() => record("click")}>Item 1</DropdownMenuItem>
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>Item 2</DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuItem>Nested</DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
    <DropdownMenuItem onClick={() => record("click")}>Item 3</DropdownMenuItem>
  </Menu>
);
export const Labels = () => (
  <Menu>
    <DropdownMenuItem>Aa</DropdownMenuItem>
    <DropdownMenuItem label="Zed">Bb</DropdownMenuItem>
    <DropdownMenuSub>
      <DropdownMenuSubTrigger label="Yard">Cc</DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuItem>Nested</DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  </Menu>
);
export const Clicks = () => (
  <Menu>
    <DropdownMenuItem onClick={() => record("click", "closes")}>Closes</DropdownMenuItem>
    <DropdownMenuItem closeOnClick={false} onClick={() => record("click", "stays")}>
      Stays
    </DropdownMenuItem>
    <DropdownMenuItem
      onClick={(event) => {
        event.preventDefault();
        record("click", "prevents");
      }}
    >
      Prevents
    </DropdownMenuItem>
    <DropdownMenuItem disabled onClick={() => record("click", "disabled")} onKeyDown={() => record("click", "disabled key")}>
      Disabled
    </DropdownMenuItem>
  </Menu>
);
export const Checks = () => (
  <Menu>
    <DropdownMenuCheckboxItem onCheckedChange={(checked) => record("change", checked)}>Off</DropdownMenuCheckboxItem>
    <DropdownMenuCheckboxItem defaultChecked>On</DropdownMenuCheckboxItem>
    <DropdownMenuCheckboxItem disabled onCheckedChange={(checked) => record("change", checked)}>
      Disabled
    </DropdownMenuCheckboxItem>
    <DropdownMenuCheckboxItem closeOnClick>Closes</DropdownMenuCheckboxItem>
    <DropdownMenuCheckboxItem onCheckedChange={(_, event) => event.preventDefault()}>Refuses</DropdownMenuCheckboxItem>
  </Menu>
);
export const Tall = () => (
  <div class="h-[300vh]">
    <Menu>
      <Full />
    </Menu>
  </div>
);
export const Wide = () => (
  <div class="h-[300vh]">
    <Menu content={{ class: "w-[calc(100vw-10px)]" }}>
      <DropdownMenuItem>One</DropdownMenuItem>
    </Menu>
  </div>
);
export const Offsets = () => (
  <div class="flex h-screen items-center justify-center">
    <Menu content={{ side: "right", sideOffset: 7, alignOffset: 5 }}>
      <DropdownMenuItem>One</DropdownMenuItem>
    </Menu>
  </div>
);
export const Radios = () => (
  <Menu>
    <DropdownMenuRadioGroup
      defaultValue="two"
      onValueChange={(value, event) => {
        record("change", value);
        if (value === "four") event.preventDefault();
      }}
    >
      <DropdownMenuLabel>Numbers</DropdownMenuLabel>
      <DropdownMenuRadioItem value="one">One</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="two">Two</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="three" disabled>
        Three
      </DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="four">Four</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="five" closeOnClick>
        Five
      </DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
  </Menu>
);

export const Lying = () => (
  <Menu root={{ orientation: "horizontal" }}>
    <Full root={{ orientation: "horizontal" }} />
  </Menu>
);
export const LyingOverUpright = () => (
  <Menu root={{ orientation: "horizontal" }}>
    <Full />
  </Menu>
);
export const LyingRtl = () => (
  <div dir="rtl">
    <Menu root={{ orientation: "horizontal" }}>
      <Full root={{ orientation: "horizontal" }} />
    </Menu>
  </div>
);
export const Opened = () => (
  <Menu root={{ defaultOpen: true }}>
    <Full />
  </Menu>
);
export const OpenedOnHover = () => (
  <Menu root={{ defaultOpen: true }} trigger={{ openOnHover: true, delay: 100 }}>
    <Full />
  </Menu>
);
export const OpenedOff = () => (
  <Menu root={{ defaultOpen: true, disabled: true }}>
    <DropdownMenuItem onClick={() => record("click", "alpha")}>Alpha</DropdownMenuItem>
    <DropdownMenuItem>Beta</DropdownMenuItem>
    <DropdownMenuSub>
      <DropdownMenuSubTrigger openOnHover={false}>Submenu</DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuItem>Nested</DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  </Menu>
);
export const HoverLate = () => (
  <Menu trigger={{ openOnHover: true, delay: 300 }}>
    <Full />
  </Menu>
);
export const Drawn = () => (
  <Menu>
    <DropdownMenuItem>Aa</DropdownMenuItem>
    <DropdownMenuItem>
      <svg width="10" height="10" aria-label="Drawn">
        <circle r="5" />
      </svg>
    </DropdownMenuItem>
    <DropdownMenuItem>{null}</DropdownMenuItem>
    <DropdownMenuItem>
      <span>B</span>
      <b>c</b>
    </DropdownMenuItem>
  </Menu>
);
export const SubNumbers = () => (
  <Menu>
    <DropdownMenuItem>Item 1</DropdownMenuItem>
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>Item 2</DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuItem>Inside</DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  </Menu>
);
export const WithDialogs = () => (
  <Menu>
    <DropdownMenuItem>One</DropdownMenuItem>
    <Dialog>
      <DialogTrigger role="menuitem" data-keep-open="">
        Open dialog
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <button type="button">Inside the dialog</button>
      </DialogContent>
    </Dialog>
    <AlertDialog>
      <AlertDialogTrigger role="menuitem" data-keep-open="">
        Open alert
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>
    <DropdownMenuItem>Two</DropdownMenuItem>
  </Menu>
);

export const InPopover = () => (
  <Popover>
    <PopoverTrigger>Open popover</PopoverTrigger>
    <PopoverContent>
      <DropdownMenu>
        <DropdownMenuTrigger>Native</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>One</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </PopoverContent>
  </Popover>
);

export const CheckNumbers = () => (
  <Menu>
    <DropdownMenuCheckboxItem onCheckedChange={(on) => record("change", on)}>Item 1</DropdownMenuCheckboxItem>
    <DropdownMenuCheckboxItem onCheckedChange={(on) => record("change", on)}>Item 2</DropdownMenuCheckboxItem>
  </Menu>
);
export const RadioNumbers = () => (
  <Menu>
    <DropdownMenuRadioGroup onValueChange={(value) => record("change", value)}>
      <DropdownMenuRadioItem value="1">Item 1</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="2">Item 2</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
  </Menu>
);
const final = (finalFocus: string | false) => (
  <div>
    <Menu content={{ finalFocus }}>
      <DropdownMenuItem>One</DropdownMenuItem>
    </Menu>
    <input aria-label="Elsewhere" id="elsewhere" />
  </div>
);
export const FinalElsewhere = () => final("elsewhere");
export const FinalNone = () => final(false);

function Changing() {
  let few = $state(false);
  $effect(() => {
    const opened = (event: Event): void => {
      if ((event as ToggleEvent).newState === "open") few = true;
    };
    document.addEventListener("toggle", opened, true);
    return () => document.removeEventListener("toggle", opened, true);
  });
  return (
    <div>
      <DropdownMenuItem>Add to Library</DropdownMenuItem>
      {!few && <DropdownMenuItem>Add to Playlist</DropdownMenuItem>}
      {!few && <DropdownMenuItem>Play Next</DropdownMenuItem>}
      {!few && <DropdownMenuItem>Play Last</DropdownMenuItem>}
      <DropdownMenuItem>Favorite</DropdownMenuItem>
      <DropdownMenuItem>Share</DropdownMenuItem>
    </div>
  );
}
export const Dynamic = () => (
  <Menu>
    <Changing />
  </Menu>
);

export const NotAButton = () => (
  <DropdownMenu>
    <DropdownMenuTrigger
      render={(props) => (
        <div {...props} role="button" tabindex={0}>
          Drawn
        </div>
      )}
    />
    <DropdownMenuContent>
      <DropdownMenuItem>One</DropdownMenuItem>
      <DropdownMenuItem>Two</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

function Triggers({ handle }: { handle?: string }) {
  return (
    <div class="flex flex-col items-start gap-40">
      {["First", "Second", "Third"].map((name) => (
        <DropdownMenuTrigger {...(handle ? { handle } : { id: name.toLowerCase() })}>{name}</DropdownMenuTrigger>
      ))}
    </div>
  );
}
export const Several = () => (
  <DropdownMenu>
    <Triggers />
    <DropdownMenuContent>
      <Full />
    </DropdownMenuContent>
  </DropdownMenu>
);
export const SeveralAway = () => (
  <div>
    <Triggers handle="several" />
    <DropdownMenu id="several">
      <DropdownMenuContent>
        <Full />
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
);
export const SeveralClickSub = () => (
  <DropdownMenu>
    <Triggers />
    <DropdownMenuContent>
      <Full sub={{ openOnHover: false }} />
    </DropdownMenuContent>
  </DropdownMenu>
);
export const SeveralAwayClickSub = () => (
  <div>
    <Triggers handle="several" />
    <DropdownMenu id="several">
      <DropdownMenuContent>
        <Full sub={{ openOnHover: false }} />
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
);

export const DisabledRendered = () => (
  <DropdownMenu>
    <DropdownMenuTrigger disabled>Native</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem>One</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

const look = { lang: "fr", class: "custom", style: { color: "green" } } as const;
export const Parts = () => (
  <DropdownMenu id="parts" defaultOpen>
    <DropdownMenuTrigger data-testid="trigger" {...look}>
      Open
    </DropdownMenuTrigger>
    <DropdownMenuContent data-testid="popup" {...look}>
      <DropdownMenuGroup data-testid="group" {...look}>
        <DropdownMenuLabel data-testid="label" {...look}>
          Label
        </DropdownMenuLabel>
        <DropdownMenuItem data-testid="item" {...look}>
          Item
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator data-testid="separator" {...look} />
      <DropdownMenuCheckboxItem data-testid="checkbox-item" {...look}>
        Check
      </DropdownMenuCheckboxItem>
      <DropdownMenuRadioGroup data-testid="radio-group" {...look}>
        <DropdownMenuRadioItem data-testid="radio-item" value="a" {...look}>
          Radio
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger data-testid="sub-trigger" {...look}>
          More
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent data-testid="sub-content" {...look}>
          <DropdownMenuItem>Inside</DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </DropdownMenuContent>
  </DropdownMenu>
);

export const RadiosFollow = () => {
  let value = $state<string | number | null>("two");
  return (
    <div>
      <button type="button" onClick={() => (value = "one")}>First</button>
      <output>{String(value)}</output>
      <Menu>
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => {
            record("change", next);
            if (next !== "four") value = next;
          }}
        >
          <DropdownMenuRadioItem value="one">One</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="two">Two</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="four">Four</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </Menu>
    </div>
  );
};

export const ManyMenus = () => (
  <div>
    {Array.from({ length: 20 }, (_, row) => (
      <DropdownMenu>
        <DropdownMenuTrigger>Row {row + 1}</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Edit</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ))}
  </div>
);

export const OwnTriggerId = () => (
  <DropdownMenu>
    <DropdownMenuTrigger id="mine">File</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger id="inner">More</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem>Deep</DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </DropdownMenuContent>
  </DropdownMenu>
);
