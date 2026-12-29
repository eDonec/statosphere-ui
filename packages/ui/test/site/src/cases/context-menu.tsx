import { Button } from "@statosphere/ui/button";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  type ContextMenuProps,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@statosphere/ui/context-menu";
import type { MenuPopupProps } from "@statosphere/ui/lib/menu";
import type { Children } from "statosphere";
import { record } from "../record";

const area = "flex h-40 w-80 items-center justify-center border";

function Menu({ root, content, children }: { root?: ContextMenuProps; content?: MenuPopupProps; children: Children }) {
  return (
    <div class="p-24">
      <button type="button">Before</button>
      <ContextMenu {...root}>
        <ContextMenuTrigger class={area}>Surface</ContextMenuTrigger>
        <ContextMenuContent class="w-40" {...content}>
          {children}
        </ContextMenuContent>
      </ContextMenu>
      <button type="button">After</button>
    </div>
  );
}

function Item({ name, disabled }: { name: string; disabled?: boolean }) {
  return (
    <ContextMenuItem disabled={disabled} onClick={() => record("click", name)}>
      {name}
    </ContextMenuItem>
  );
}

function Items() {
  return (
    <>
      <Item name="One" />
      <Item name="Two" disabled />
      <ContextMenuSub>
        <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
        <ContextMenuSubContent>
          <Item name="Deep" />
        </ContextMenuSubContent>
      </ContextMenuSub>
      <ContextMenuItem>Last</ContextMenuItem>
    </>
  );
}

export const Basic = () => (
  <Menu>
    <Items />
  </Menu>
);
export const AtCursor = () => (
  <Menu content={{ alignOffset: 0 }}>
    <Items />
  </Menu>
);
export const Negative = () => (
  <Menu content={{ alignOffset: -5 }}>
    <Items />
  </Menu>
);
export const Below = () => (
  <Menu content={{ side: "bottom", alignOffset: 0 }}>
    <Items />
  </Menu>
);
export const Disabled = () => (
  <Menu root={{ disabled: true }}>
    <Items />
  </Menu>
);
export const Rtl = () => (
  <div dir="rtl">
    <Menu content={{ side: "inline-end" }}>
      <Items />
    </Menu>
  </div>
);
export const RtlBelow = () => (
  <div dir="rtl">
    <Menu content={{ side: "bottom" }}>
      <Items />
    </Menu>
  </div>
);
export const Corner = () => (
  <ContextMenu>
    <ContextMenuTrigger class="fixed inset-0">Surface</ContextMenuTrigger>
    <ContextMenuContent class="h-30 w-40">
      <ContextMenuItem>One</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
);
export const High = () => (
  <ContextMenu>
    <ContextMenuTrigger class="fixed inset-0">Surface</ContextMenuTrigger>
    <ContextMenuContent class="w-40">
      <ContextMenuItem class="h-120">One</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
);
export const Broad = () => (
  <ContextMenu>
    <ContextMenuTrigger class="fixed inset-0">Surface</ContextMenuTrigger>
    <ContextMenuContent side="bottom" class="w-175">
      <ContextMenuItem>One</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
);
export const Moved = () => (
  <div class="translate-x-10 translate-y-10">
    <Menu content={{ alignOffset: 0 }}>
      <Items />
    </Menu>
  </div>
);
export const Tall = () => (
  <div class="h-[300vh]">
    <Menu>
      <Items />
    </Menu>
  </div>
);
export const Wide = () => (
  <div class="h-[300vh]">
    <Menu content={{ class: "w-[calc(100vw-10px)]" }}>
      <Items />
    </Menu>
  </div>
);
export const Nested = () => (
  <ContextMenu>
    <ContextMenuTrigger class="block p-20">
      outer
      <ContextMenu>
        <ContextMenuTrigger class={area}>inner</ContextMenuTrigger>
        <ContextMenuContent aria-label="Inner">
          <ContextMenuItem>In</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </ContextMenuTrigger>
    <ContextMenuContent aria-label="Outer">
      <ContextMenuItem>Out</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
);
export const Rendered = () => (
  <ContextMenu>
    <ContextMenuTrigger class="p-4" data-custom="yes" style={{ color: "green" }} render={(props) => <section data-own="yes" {...props} />}>
      Surface
    </ContextMenuTrigger>
    <ContextMenuContent>
      <ContextMenuItem>One</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
);
export const Slotted = () => (
  <ContextMenu>
    <ContextMenuTrigger class="p-4" data-custom="yes" style={{ color: "green" }} render={<Button variant="outline" class="mt-3" />}>
      Surface
    </ContextMenuTrigger>
    <ContextMenuContent>
      <ContextMenuItem>One</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
);
export const StyledByRender = () => (
  <ContextMenu>
    <ContextMenuTrigger render={(props) => <section {...props} style={{ "text-indent": "3px" }} />}>Surface</ContextMenuTrigger>
  </ContextMenu>
);
export const StyledBySlot = () => (
  <ContextMenu>
    <ContextMenuTrigger render={<Button style={{ "text-indent": "3px" }} />}>Surface</ContextMenuTrigger>
  </ContextMenu>
);
export const Plain = () => (
  <ContextMenu>
    <ContextMenuTrigger class="p-4" data-custom="yes" style={{ color: "green" }}>
      Surface
    </ContextMenuTrigger>
    <ContextMenuContent>
      <ContextMenuItem>One</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
);
export const Choices = () => (
  <Menu>
    <ContextMenuCheckboxItem onCheckedChange={(checked) => record("check", checked)}>Shown</ContextMenuCheckboxItem>
    <ContextMenuRadioGroup defaultValue="light" onValueChange={(value) => record("pick", value)}>
      <ContextMenuRadioItem value="light">Light</ContextMenuRadioItem>
      <ContextMenuRadioItem value="dark">Dark</ContextMenuRadioItem>
    </ContextMenuRadioGroup>
  </Menu>
);
