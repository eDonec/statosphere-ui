import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { render } from "statosphere/test";
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "@statosphere/ui/alert-dialog";
import { Badge } from "@statosphere/ui/badge";
import { Button } from "@statosphere/ui/button";
import { Collapsible, CollapsibleTrigger } from "@statosphere/ui/collapsible";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@statosphere/ui/dialog";
import { DropdownMenu, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { Item } from "@statosphere/ui/item";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { Sheet, SheetContent, SheetTrigger } from "@statosphere/ui/sheet";
import { SidebarGroupAction, SidebarMenuAction, SidebarMenuButton, SidebarProvider } from "@statosphere/ui/sidebar";
import { Toggle } from "@statosphere/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";
import { Tooltip, TooltipTrigger } from "@statosphere/ui/tooltip";

const parts: Record<string, { plain: JSX.Element; call: JSX.Element; button: JSX.Element }> = {
  "item": {
    plain: <Item render={<a href="/x" />}>Text</Item>,
    call: <Item render={(props) => <a href="/x" {...props} />}>Text</Item>,
    button: <Item render={<Button variant="outline" />}>Text</Item>,
  },
  "sidebar-menu-button": {
    plain: <SidebarProvider><SidebarMenuButton render={<a href="/x" />}>Text</SidebarMenuButton></SidebarProvider>,
    call: <SidebarProvider><SidebarMenuButton render={(props) => <a href="/x" {...props} />}>Text</SidebarMenuButton></SidebarProvider>,
    button: <SidebarProvider><SidebarMenuButton render={<Button variant="outline" />}>Text</SidebarMenuButton></SidebarProvider>,
  },
  "dialog-trigger": {
    plain: <Dialog><DialogTrigger render={<a href="/x" />}>Text</DialogTrigger><DialogContent>Content</DialogContent></Dialog>,
    call: <Dialog><DialogTrigger render={(props) => <a href="/x" {...props} />}>Text</DialogTrigger><DialogContent>Content</DialogContent></Dialog>,
    button: <Dialog><DialogTrigger render={<Button variant="outline" />}>Text</DialogTrigger><DialogContent>Content</DialogContent></Dialog>,
  },
  "dialog-close": {
    plain: <Dialog><DialogContent><DialogClose render={<a href="/x" />}>Text</DialogClose></DialogContent></Dialog>,
    call: <Dialog><DialogContent><DialogClose render={(props) => <a href="/x" {...props} />}>Text</DialogClose></DialogContent></Dialog>,
    button: <Dialog><DialogContent><DialogClose render={<Button variant="outline" />}>Text</DialogClose></DialogContent></Dialog>,
  },
  "dropdown-menu-trigger": {
    plain: <DropdownMenu><DropdownMenuTrigger render={<a href="/x" />}>Text</DropdownMenuTrigger></DropdownMenu>,
    call: <DropdownMenu><DropdownMenuTrigger render={(props) => <a href="/x" {...props} />}>Text</DropdownMenuTrigger></DropdownMenu>,
    button: <DropdownMenu><DropdownMenuTrigger render={<Button variant="outline" />}>Text</DropdownMenuTrigger></DropdownMenu>,
  },
};

describe("render", () => {
  for (const [name, { plain, call, button }] of Object.entries(parts)) {
    const link = new RegExp(`<a(?=[^>]*href="/x")[^>]*data-slot="${name}"[^>]*>(<!--.*?-->)*Text`);

    test(`${name} takes a plain element`, async () => {
      assert.match((await render(plain)).html, link);
    });

    test(`${name} takes a function`, async () => {
      assert.match((await render(call)).html, link);
    });

    test(`${name} takes a component`, async () => {
      assert.match((await render(button)).html, new RegExp(`<button[^>]*data-slot="${name}"[^>]*>(<!--.*?-->)*Text`));
    });
  }

  test("a plain element is found under a part in a part", async () => {
    const { html } = await render(
      <Dialog>
        <DialogTrigger render={<SidebarMenuButton render={<a href="/x" />} />}>Text</DialogTrigger>
      </Dialog>,
    );
    assert.match(html, /<a(?=[^>]*href="\/x")(?=[^>]*data-slot="dialog-trigger")[^>]*aria-haspopup="dialog"[^>]*>(<!--.*?-->)*Text/);
  });

  test("a tooltip around the trigger of a menu keeps the anchors of both on one button", async () => {
    const { html } = await render(
      <DropdownMenu id="menu">
        <Tooltip id="tip">
          <TooltipTrigger render={<DropdownMenuTrigger render={<Button />} />}>Text</TooltipTrigger>
        </Tooltip>
      </DropdownMenu>,
    );
    assert.equal(html.match(/<button/g)?.length, 1);
    const [button] = html.match(/<button[^>]*>/)!;
    for (const part of [/ popovertarget="/, / data-popup="/, /--a-over:--[^;]+,;/, /--a-open:--/]) assert.match(button, part);
  });

  const given: Record<string, (own: { type?: "submit" }) => JSX.Element> = {
    AlertDialogTrigger: (own) => <AlertDialog><AlertDialogTrigger render={<Button {...own} />}>Text</AlertDialogTrigger><AlertDialogContent>Content</AlertDialogContent></AlertDialog>,
    CollapsibleTrigger: (own) => <Collapsible><CollapsibleTrigger render={<Button {...own} />}>Text</CollapsibleTrigger></Collapsible>,
    DialogTrigger: (own) => <Dialog><DialogTrigger render={<Button {...own} />}>Text</DialogTrigger><DialogContent>Content</DialogContent></Dialog>,
    DialogClose: (own) => <Dialog><DialogContent showCloseButton={false}><DialogClose render={<Button {...own} />}>Text</DialogClose></DialogContent></Dialog>,
    DropdownMenuTrigger: (own) => <DropdownMenu><DropdownMenuTrigger render={<Button {...own} />}>Text</DropdownMenuTrigger></DropdownMenu>,
    PopoverTrigger: (own) => <Popover><PopoverTrigger render={<Button {...own} />}>Text</PopoverTrigger><PopoverContent>Content</PopoverContent></Popover>,
    SheetTrigger: (own) => <Sheet><SheetTrigger render={<Button {...own} />}>Text</SheetTrigger><SheetContent>Content</SheetContent></Sheet>,
    SidebarGroupAction: (own) => <SidebarProvider><SidebarGroupAction render={<Button {...own} />}>Text</SidebarGroupAction></SidebarProvider>,
    SidebarMenuAction: (own) => <SidebarProvider><SidebarMenuAction render={<Button {...own} />}>Text</SidebarMenuAction></SidebarProvider>,
    SidebarMenuButton: (own) => <SidebarProvider><SidebarMenuButton render={<Button {...own} />}>Text</SidebarMenuButton></SidebarProvider>,
    TooltipTrigger: (own) => <Tooltip><TooltipTrigger render={<Button {...own} />}>Text</TooltipTrigger></Tooltip>,
  };
  for (const [name, part] of Object.entries(given))
    test(`a button given to ${name} keeps its type, so that it does not send the form around it`, async () => {
      assert.match((await render(<form>{part({})}</form>)).html, /<button(?=[^>]* type="button")[^>]*>(?:<!--.*?-->)*Text/);
      assert.match((await render(<form>{part({ type: "submit" })}</form>)).html, /<button(?=[^>]* type="submit")[^>]*>(?:<!--.*?-->)*Text/);
    });

  const inTooltip: Record<string, JSX.Element> = {
    DialogTrigger: <Dialog><Tooltip><TooltipTrigger render={<DialogTrigger />}>Text</TooltipTrigger></Tooltip><DialogContent>Content</DialogContent></Dialog>,
    Toggle: <Tooltip><TooltipTrigger render={<Toggle />}>Text</TooltipTrigger></Tooltip>,
    ToggleGroupItem: <ToggleGroup><Tooltip><TooltipTrigger render={<ToggleGroupItem value="a" />}>Text</TooltipTrigger></Tooltip></ToggleGroup>,
  };
  for (const [name, element] of Object.entries(inTooltip))
    test(`${name} given to a TooltipTrigger stays of type button`, async () => {
      assert.match((await render(element)).html, /<button(?=[^>]* type="button")[^>]*>(?:<!--.*?-->)*Text/);
    });

  const buttons: Record<string, (given: { type?: "submit" }) => JSX.Element> = {
    Button: (given) => <Button {...given}>Text</Button>,
    DialogTrigger: (given) => <Dialog><DialogTrigger {...given}>Text</DialogTrigger></Dialog>,
    DialogClose: (given) => <Dialog><DialogContent showCloseButton={false}><DialogClose {...given}>Text</DialogClose></DialogContent></Dialog>,
    DropdownMenuTrigger: (given) => <DropdownMenu><DropdownMenuTrigger {...given}>Text</DropdownMenuTrigger></DropdownMenu>,
    SidebarMenuButton: (given) => <SidebarProvider><SidebarMenuButton {...given}>Text</SidebarMenuButton></SidebarProvider>,
    TooltipTrigger: (given) => <Tooltip><TooltipTrigger {...given}>Text</TooltipTrigger></Tooltip>,
  };
  for (const [name, part] of Object.entries(buttons))
    test(`${name} is of type button, or of the type that the page gives`, async () => {
      const typeOf = (html: string): string | undefined => /<button(?=[^>]*data-slot)[^>]* type="(\w+)"[^>]*>(?:<!--.*?-->)*Text/.exec(html)?.[1];
      assert.equal(typeOf((await render(part({ type: "submit" }))).html), "submit");
      assert.equal(typeOf((await render(part({}))).html), "button");
    });
});

describe("what the part and the given element both say", () => {
  const tag = async (one: JSX.Element, name: string): Promise<string> => new RegExp(`<${name}[^>]*>`).exec((await render(one)).html)![0];

  test("an attribute of the given element wins", async () => {
    assert.match(await tag(<Badge title="part" id="part" render={<a title="given" href="/x" />}>T</Badge>, "a"), /(?=.* id="part")(?=.* title="given")/);
    assert.match(await tag(<Dialog><DialogTrigger title="part" render={<Button title="given" type="submit" />}>T</DialogTrigger></Dialog>, "button"), /(?=.* type="submit")(?=.* title="given")/);
  });

  test("`undefined` on the given element counts as not written", async () => {
    assert.match(await tag(<Badge title="part" render={<a title={undefined} href="/x" />}>T</Badge>, "a"), / title="part"/);
    assert.match(await tag(<Dialog><DialogTrigger title="part" render={<Button title={undefined} />}>T</DialogTrigger></Dialog>, "button"), / title="part"/);
  });

  test("`undefined` on the part takes its default away and leaves that of the given component", async () => {
    const trigger = await tag(<Dialog><DialogTrigger aria-haspopup={undefined} render={<Button />}>T</DialogTrigger></Dialog>, "button");
    assert.doesNotMatch(trigger, /aria-haspopup/);
    assert.match(trigger, / type="button"/);
    assert.match(await tag(<Badge data-slot={undefined} render={<Button />}>T</Badge>, "button"), / data-slot="button"/);
  });
});
