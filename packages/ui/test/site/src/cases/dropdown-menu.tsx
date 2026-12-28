import { Button } from "@statosphere/ui/button";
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
import type { MenuRootProps, MenuSubTriggerProps, MenuTriggerProps } from "@statosphere/ui/lib/menu";
import type { Children } from "statosphere";
import { record } from "../record";

function Menu({ root, trigger, children }: { root?: MenuRootProps; trigger?: MenuTriggerProps; children: Children }) {
  return (
    <div>
      <button type="button">Before</button>
      <DropdownMenu {...root}>
        <DropdownMenuTrigger render={<Button variant="outline" />} {...trigger}>
          Open
        </DropdownMenuTrigger>
        <DropdownMenuContent class="w-40">{children}</DropdownMenuContent>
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
  <Menu root={{ closeParentOnEsc: true }}>
    <Full />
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
    <DropdownMenu>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent class="w-[calc(100vw-10px)]">
        <DropdownMenuItem>One</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
);
export const Offsets = () => (
  <div class="flex h-screen items-center justify-center">
    <DropdownMenu>
      <DropdownMenuTrigger>Open the menu</DropdownMenuTrigger>
      <DropdownMenuContent class="w-40" side="right" sideOffset={7} alignOffset={5}>
        <DropdownMenuItem>One</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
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
