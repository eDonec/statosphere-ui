import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { render } from "statosphere/test";
import { Button } from "@statosphere/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@statosphere/ui/dialog";
import { DropdownMenu, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { Item } from "@statosphere/ui/item";
import { SidebarMenuButton, SidebarProvider } from "@statosphere/ui/sidebar";
import type { Render } from "@statosphere/ui/slot";

const parts: Record<string, (render: Render) => JSX.Element> = {
  item: (given) => <Item render={given}>Text</Item>,
  "sidebar-menu-button": (given) => (
    <SidebarProvider>
      <SidebarMenuButton render={given}>Text</SidebarMenuButton>
    </SidebarProvider>
  ),
  "dialog-trigger": (given) => (
    <Dialog>
      <DialogTrigger render={given}>Text</DialogTrigger>
      <DialogContent>Content</DialogContent>
    </Dialog>
  ),
  "dialog-close": (given) => (
    <Dialog>
      <DialogContent>
        <DialogClose render={given}>Text</DialogClose>
      </DialogContent>
    </Dialog>
  ),
  "dropdown-menu-trigger": (given) => (
    <DropdownMenu>
      <DropdownMenuTrigger render={given}>Text</DropdownMenuTrigger>
    </DropdownMenu>
  ),
};

describe("render", () => {
  for (const [name, part] of Object.entries(parts)) {
    test(`${name} stops the build for a plain element and shows the way out`, async () => {
      await assert.rejects(render(part(<a href="/x" />)), (error: Error) => {
        assert.match(error.message, new RegExp(`\`${name}\``));
        assert.ok(error.message.includes('render={(props) => <a href="/x" {...props} />}'), error.message);
        return true;
      });
    });

    test(`${name} takes a function`, async () => {
      const { html } = await render(part((props) => <a href="/x" {...props} />));
      assert.match(html, new RegExp(`<a href="/x"[^>]*data-slot="${name}"[^>]*>(<!--.*?-->)*Text`));
    });

    test(`${name} takes a component that reads the slot`, async () => {
      assert.match((await render(part(<Button variant="outline" />))).html, new RegExp(`<button[^>]*data-slot="${name}"[^>]*>(<!--.*?-->)*Text`));
    });
  }

  test("a plain element is found under a part that takes the slot of another", async () => {
    await assert.rejects(
      render(
        <Dialog>
          <DialogTrigger render={<SidebarMenuButton render={<a href="/x" />} />}>Text</DialogTrigger>
        </Dialog>,
      ),
      /takes neither its attributes nor its children/,
    );
  });
});
