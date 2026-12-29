import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPositioner,
  type NavigationMenuProps,
  NavigationMenuTrigger,
} from "@statosphere/ui/navigation-menu";
import { Slot } from "@statosphere/ui/slot";
import type { Children } from "statosphere";
import { record } from "../record";

function Item({ value, name, children }: { value?: string | number | boolean; name: string; children: Children }) {
  return (
    <NavigationMenuItem value={value}>
      <NavigationMenuTrigger>{name}</NavigationMenuTrigger>
      <NavigationMenuContent>{children}</NavigationMenuContent>
    </NavigationMenuItem>
  );
}

function Links({ names, close = false }: { names: string[]; close?: boolean }) {
  return (
    <div>
      {names.map((name) => (
        <NavigationMenuLink href={`#${name}`} closeOnClick={close}>
          {name}
        </NavigationMenuLink>
      ))}
    </div>
  );
}

function Menu({ close = false, ...props }: Omit<NavigationMenuProps, "children"> & { close?: boolean }) {
  return (
    <div>
      <button type="button">First</button>
      <NavigationMenu {...props}>
        <NavigationMenuList>
          <Item value="one" name="Item 1">
            <div style={{ width: "300px", height: "120px" }}>
              <Links names={["Link 1", "Link 2"]} close={close} />
            </div>
          </Item>
          <Item value="two" name="Item 2">
            <div style={{ width: "200px", height: "200px" }}>
              <Links names={["Link 3", "Link 4"]} close={close} />
            </div>
          </Item>
        </NavigationMenuList>
      </NavigationMenu>
      <button type="button" style={{ position: "fixed", bottom: "0", left: "0" }}>
        Last
      </button>
    </div>
  );
}

export const Basic = () => <Menu />;
export const Closing = () => <Menu close />;
export const Delayed = () => <Menu delay={400} />;
export const Lingering = () => <Menu closeDelay={400} />;
export const Open = () => <Menu defaultValue="one" />;
export const Vertical = () => <Menu orientation="vertical" />;
export const Rtl = () => (
  <div dir="rtl">
    <Menu />
  </div>
);
export const VerticalRtl = () => (
  <div dir="rtl">
    <Menu orientation="vertical" />
  </div>
);
export const End = () => <Menu align="end" />;
export const Recorded = () => <Menu onValueChange={(value) => record("value", value)} />;
export const Completed = () => <Menu onOpenChangeComplete={(open) => record("complete", open)} />;
export const Refused = () => (
  <Menu
    onValueChange={(value, event) => {
      record("value", value);
      if (value === "two") event.preventDefault();
    }}
  />
);

export function Controlled() {
  let value = $state<string | number | boolean | null>("one");
  return (
    <div>
      <NavigationMenu value={value} onValueChange={(next) => record("value", next)}>
        <NavigationMenuList>
          <Item value="one" name="Item 1">
            <div style={{ width: "300px", height: "120px" }}>Panel 1</div>
          </Item>
          <Item value="two" name="Item 2">
            <div style={{ width: "200px", height: "200px" }}>Panel 2</div>
          </Item>
        </NavigationMenuList>
      </NavigationMenu>
      <div style={{ position: "fixed", bottom: "0", left: "0" }}>
        <button type="button" onPointerEnter={() => (value = "one")}>
          To one
        </button>
        <button type="button" onPointerEnter={() => (value = "two")}>
          To two
        </button>
        <button type="button" onPointerEnter={() => (value = null)}>
          To none
        </button>
      </div>
    </div>
  );
}

const Falsy = ({ value }: { value: string | number | boolean }) => (
  <NavigationMenu onValueChange={(next) => record("value", next)}>
    <NavigationMenuList>
      <Item value={value} name="Zero">
        <Links names={["Zero link"]} />
      </Item>
    </NavigationMenuList>
  </NavigationMenu>
);
export const Zero = () => <Falsy value={0} />;
export const Empty = () => <Falsy value="" />;
export const False = () => <Falsy value={false} />;

export const Unnamed = () => (
  <NavigationMenu>
    <NavigationMenuList>
      <Item name="Overview">
        <Links names={["Quick Start"]} />
      </Item>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Handbook</NavigationMenuTrigger>
        <NavigationMenuContent>
          <Links names={["Styling"]} />
        </NavigationMenuContent>
        <NavigationMenuContent>
          <Links names={["Second"]} />
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Bare</NavigationMenuTrigger>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
);

export const Disabled = () => (
  <NavigationMenu onValueChange={(value) => record("value", value)}>
    <NavigationMenuList>
      <NavigationMenuItem value="one">
        <NavigationMenuTrigger disabled>Item 1</NavigationMenuTrigger>
        <NavigationMenuContent>
          <Links names={["Link 1"]} />
        </NavigationMenuContent>
      </NavigationMenuItem>
      <Item value="two" name="Item 2">
        <Links names={["Link 2"]} />
      </Item>
    </NavigationMenuList>
  </NavigationMenu>
);

export const TopLink = () => (
  <NavigationMenu>
    <NavigationMenuList>
      <Item value="one" name="Item 1">
        <div style={{ width: "675px", height: "220px" }}>Panel 1</div>
      </Item>
      <NavigationMenuItem>
        <NavigationMenuLink href="#top" active>
          Top link
        </NavigationMenuLink>
      </NavigationMenuItem>
      <Item value="two" name="Item 2">
        <div style={{ width: "500px", height: "180px" }}>Panel 2</div>
      </Item>
      <NavigationMenuItem>
        <NavigationMenuLink href="#other">Other link</NavigationMenuLink>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
);

const Nest = ({ close = false, onValueChange }: { close?: boolean; onValueChange?: NavigationMenuProps["onValueChange"] }) => (
  <NavigationMenu onValueChange={onValueChange}>
    <NavigationMenuList>
      <Item value="one" name="Item 1">
        <div style={{ width: "300px", height: "160px" }}>
          <Links names={["Link 1"]} close={close} />
          <NavigationMenu>
            <NavigationMenuList>
              <Item value="inner" name="Nested 1">
                <Links names={["Nested link 1", "Nested link 2"]} close={close} />
              </Item>
              <Item value="outer" name="Nested 2">
                <Links names={["Nested link 3"]} close={close} />
              </Item>
            </NavigationMenuList>
          </NavigationMenu>
        </div>
      </Item>
      <Item value="two" name="Item 2">
        <Links names={["Link 3"]} />
      </Item>
    </NavigationMenuList>
  </NavigationMenu>
);
export const Nested = () => <Nest />;
export const NestedClosing = () => <Nest close onValueChange={(value) => record("value", value)} />;

export const Deep = () => (
  <NavigationMenu>
    <NavigationMenuList>
      <Item value="one" name="Level 1">
        <NavigationMenu>
          <NavigationMenuList>
            <Item value="one" name="Level 2">
              <Links names={["Level 2 link"]} />
              <NavigationMenu>
                <NavigationMenuList>
                  <Item value="one" name="Level 3">
                    <Links names={["Level 3 link"]} close />
                  </Item>
                  <Item value="two" name="Level 3 other">
                    <Links names={["Level 3 other link"]} />
                  </Item>
                </NavigationMenuList>
              </NavigationMenu>
            </Item>
          </NavigationMenuList>
        </NavigationMenu>
      </Item>
    </NavigationMenuList>
  </NavigationMenu>
);

export const WithPopups = () => (
  <NavigationMenu>
    <NavigationMenuList>
      <Item value="one" name="Item 1">
        <div style={{ width: "300px", height: "160px" }}>
          <Dialog>
            <DialogTrigger>Open dialog</DialogTrigger>
            <DialogContent>
              <DialogTitle>Dialog</DialogTitle>
              <button type="button">Inside dialog</button>
            </DialogContent>
          </Dialog>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem closeOnClick={false}>Inside menu</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </Item>
    </NavigationMenuList>
  </NavigationMenu>
);

function Panel() {
  let stage = $state(0);
  return (
    <div style={{ width: "250px" }}>
      <button type="button" onClick={() => (stage += 1)}>
        Grow
      </button>
      {stage >= 1 && <div style={{ width: "250px", height: "100px" }}>Extra</div>}
      {stage >= 2 && <div style={{ width: "250px", height: "50px" }}>More</div>}
    </div>
  );
}
export const Growing = () => (
  <NavigationMenu>
    <NavigationMenuList>
      <Item value="one" name="Item 1">
        <Panel />
      </Item>
      <Item value="two" name="Item 2">
        <div style={{ width: "400px", height: "300px" }}>Panel 2</div>
      </Item>
    </NavigationMenuList>
  </NavigationMenu>
);

export const Elsewhere = () => (
  <div data-slot="navigation-menu">
    <NavigationMenuPositioner anchor="--spot" />
    <div style={{ position: "fixed", left: "400px", top: "300px", width: "100px", height: "20px", "anchor-name": "--spot" }}>Spot</div>
  </div>
);

export const IndicatorElement = () => <NavigationMenuIndicator render={(props) => <i {...props} />} />;

export const Indicators = () => (
  <NavigationMenu defaultValue="one">
    <NavigationMenuList>
      <NavigationMenuItem value="one">
        <NavigationMenuTrigger>Item 1</NavigationMenuTrigger>
        <NavigationMenuIndicator />
        <NavigationMenuContent>
          <Links names={["Link 1"]} />
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem value="two">
        <NavigationMenuTrigger>Item 2</NavigationMenuTrigger>
        <NavigationMenuIndicator />
        <NavigationMenuContent>
          <Links names={["Link 2"]} />
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
);

export const AtTheEdge = () => (
  <div style={{ "padding-inline-start": "700px" }}>
    <NavigationMenu>
      <NavigationMenuList>
        <Item value="one" name="Item 1">
          <div style={{ width: "700px", height: "120px" }}>Wide</div>
        </Item>
      </NavigationMenuList>
    </NavigationMenu>
  </div>
);

function Stand({ own }: { own?: boolean }) {
  const slot = $use(Slot);
  return (
    <section data-own="yes" {...slot?.attributes} class={["mt-3", slot?.attributes.class]} {...(own ? { style: { "text-indent": "3px" } } : {})}>
      <Slot.Provider value={null}>{slot?.children}</Slot.Provider>
    </section>
  );
}
const given = { class: "p-4", "data-custom": "yes", style: { color: "green" } } as const;

export const Plain = () => (
  <NavigationMenu {...given} defaultValue="one">
    <NavigationMenuList {...given}>
      <NavigationMenuItem {...given} value="one">
        <NavigationMenuTrigger {...given}>Item 1</NavigationMenuTrigger>
        <NavigationMenuContent {...given}>
          <NavigationMenuLink {...given} href="#one">
            Link 1
          </NavigationMenuLink>
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
);
export const Rendered = () => (
  <NavigationMenu defaultValue="one">
    <NavigationMenuList {...given} render={(props) => <section data-own="yes" {...props} />}>
      <NavigationMenuItem {...given} value="one" render={(props) => <section data-own="yes" {...props} />}>
        <NavigationMenuTrigger {...given} render={(props) => <section data-own="yes" {...props} />}>
          Item 1
        </NavigationMenuTrigger>
        <NavigationMenuContent {...given} render={(props) => <section data-own="yes" {...props} />}>
          <NavigationMenuLink {...given} render={(props) => <section data-own="yes" {...props} />}>
            Link 1
          </NavigationMenuLink>
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
);
export const Slotted = () => (
  <NavigationMenu defaultValue="one">
    <NavigationMenuList {...given} render={<Stand />}>
      <NavigationMenuItem {...given} value="one" render={<Stand />}>
        <NavigationMenuTrigger {...given} render={<Stand />}>
          Item 1
        </NavigationMenuTrigger>
        <NavigationMenuContent {...given} render={<Stand />}>
          <NavigationMenuLink {...given} render={<Stand />}>
            Link 1
          </NavigationMenuLink>
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
);
export const StyledByRender = () => (
  <NavigationMenu defaultValue="one">
    <NavigationMenuList render={(props) => <section {...props} style={{ "text-indent": "3px" }} />}>
      <NavigationMenuItem value="one" render={(props) => <section {...props} style={{ "text-indent": "3px" }} />}>
        <NavigationMenuTrigger render={(props) => <section {...props} style={{ "text-indent": "3px" }} />}>Item 1</NavigationMenuTrigger>
        <NavigationMenuContent render={(props) => <section {...props} style={{ "text-indent": "3px" }} />}>
          <NavigationMenuLink render={(props) => <section {...props} style={{ "text-indent": "3px" }} />}>Link 1</NavigationMenuLink>
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
);
export const StyledBySlot = () => (
  <NavigationMenu defaultValue="one">
    <NavigationMenuList render={<Stand own />}>
      <NavigationMenuItem value="one" render={<Stand own />}>
        <NavigationMenuTrigger render={<Stand own />}>Item 1</NavigationMenuTrigger>
        <NavigationMenuContent render={<Stand own />}>
          <NavigationMenuLink render={<Stand own />}>Link 1</NavigationMenuLink>
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
);
