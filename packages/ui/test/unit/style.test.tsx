import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { render } from "statosphere/test";
import { Button } from "@statosphere/ui/button";
import { CardDescription, CardTitle } from "@statosphere/ui/card";
import { Combobox, ComboboxChips, ComboboxChipsInput, ComboboxContent, ComboboxInput, ComboboxList } from "@statosphere/ui/combobox";
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "@statosphere/ui/context-menu";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Input } from "@statosphere/ui/input";
import { InputGroupAddon } from "@statosphere/ui/input-group";
import { Label } from "@statosphere/ui/label";
import { NavigationMenuPositioner } from "@statosphere/ui/navigation-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { Select, SelectContent, SelectTrigger } from "@statosphere/ui/select";
import { SidebarGroupAction, SidebarGroupLabel, SidebarMenuAction, SidebarMenuButton, SidebarMenuSubButton, SidebarProvider } from "@statosphere/ui/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";

type Style = JSX.Style | undefined;

const parts: Record<string, [slot: string, own: string, draw: (style: Style) => JSX.Element]> = {
  ContextMenuTrigger: ["context-menu-trigger", "-webkit-touch-callout", (style) => <ContextMenu><ContextMenuTrigger style={style}>Text</ContextMenuTrigger><ContextMenuContent>Text</ContextMenuContent></ContextMenu>],
  DropdownMenuContent: ["dropdown-menu-content", "position-anchor", (style) => <DropdownMenu><DropdownMenuTrigger>Text</DropdownMenuTrigger><DropdownMenuContent style={style}>Text</DropdownMenuContent></DropdownMenu>],
  DropdownMenuTrigger: ["dropdown-menu-trigger", "--a-open", (style) => <DropdownMenu><DropdownMenuTrigger style={style}>Text</DropdownMenuTrigger><DropdownMenuContent>Text</DropdownMenuContent></DropdownMenu>],
  ComboboxContent: ["combobox-content", "position-anchor", (style) => <Combobox><ComboboxInput /><ComboboxContent style={style}><ComboboxList /></ComboboxContent></Combobox>],
  ComboboxChips: ["combobox-chips", "--a-open", (style) => <Combobox multiple><ComboboxChips style={style}><ComboboxChipsInput /></ComboboxChips><ComboboxContent><ComboboxList /></ComboboxContent></Combobox>],
  HoverCardTrigger: ["hover-card-trigger", "--a-over", (style) => <HoverCard><HoverCardTrigger style={style}>Text</HoverCardTrigger><HoverCardContent>Text</HoverCardContent></HoverCard>],
  HoverCardContent: ["hover-card-content", "position-anchor", (style) => <HoverCard><HoverCardTrigger>Text</HoverCardTrigger><HoverCardContent style={style}>Text</HoverCardContent></HoverCard>],
  NavigationMenuPositioner: ["navigation-menu-positioner", "position-anchor", (style) => <NavigationMenuPositioner style={style} />],
  PopoverTrigger: ["popover-trigger", "--a-open", (style) => <Popover><PopoverTrigger style={style}>Text</PopoverTrigger><PopoverContent>Text</PopoverContent></Popover>],
  PopoverContent: ["popover-content", "position-anchor", (style) => <Popover><PopoverTrigger>Text</PopoverTrigger><PopoverContent style={style}>Text</PopoverContent></Popover>],
  SelectTrigger: ["select-trigger", "--a-open", (style) => <Select><SelectTrigger style={style}>Text</SelectTrigger><SelectContent>Text</SelectContent></Select>],
  SelectContent: ["select-content", "position-anchor", (style) => <Select><SelectTrigger>Text</SelectTrigger><SelectContent style={style}>Text</SelectContent></Select>],
  SidebarProvider: ["sidebar-wrapper", "--sidebar-width", (style) => <SidebarProvider style={style}>Text</SidebarProvider>],
  TooltipTrigger: ["tooltip-trigger", "--a-over", (style) => <Tooltip><TooltipTrigger style={style}>Text</TooltipTrigger><TooltipContent>Text</TooltipContent></Tooltip>],
  TooltipContent: ["tooltip-content", "position-anchor", (style) => <Tooltip><TooltipTrigger>Text</TooltipTrigger><TooltipContent style={style}>Text</TooltipContent></Tooltip>],
};

const inside: Record<string, (style: Style) => JSX.Element> = {
  Button: (style) => <PopoverTrigger render={<Button style={style} />}>Text</PopoverTrigger>,
  CardDescription: (style) => <PopoverTrigger render={<CardDescription style={style} />}>Text</PopoverTrigger>,
  CardTitle: (style) => <PopoverTrigger render={<CardTitle style={style} />}>Text</PopoverTrigger>,
  Input: (style) => <PopoverTrigger render={<Input style={style} />} />,
  InputGroupAddon: (style) => <PopoverTrigger render={<InputGroupAddon style={style} />}>Text</PopoverTrigger>,
  Label: (style) => <PopoverTrigger render={<Label style={style} />}>Text</PopoverTrigger>,
  SidebarGroupAction: (style) => <PopoverTrigger render={<SidebarGroupAction style={style} />}>Text</PopoverTrigger>,
  SidebarGroupLabel: (style) => <PopoverTrigger render={<SidebarGroupLabel style={style} />}>Text</PopoverTrigger>,
  SidebarMenuAction: (style) => <PopoverTrigger render={<SidebarMenuAction style={style} />}>Text</PopoverTrigger>,
  SidebarMenuButton: (style) => <PopoverTrigger render={<SidebarMenuButton style={style} />}>Text</PopoverTrigger>,
  SidebarMenuSubButton: (style) => <PopoverTrigger render={<SidebarMenuSubButton style={style} />}>Text</PopoverTrigger>,
};
for (const [name, trigger] of Object.entries(inside)) parts[`PopoverTrigger with ${name}`] = ["popover-trigger", "--a-open", (style) => <Popover>{trigger(style)}<PopoverContent>Text</PopoverContent></Popover>];

const styleOf = async (jsx: JSX.Element, slot: string): Promise<Record<string, string>> => {
  const { html } = await render(jsx);
  const tag = [...html.matchAll(/<[a-z][^>]*>/g)].map(([text]) => text).find((text) => text.includes(`data-slot="${slot}"`));
  assert.ok(tag, `no ${slot} in ${html}`);
  const text = / style="([^"]*)"/.exec(tag)?.[1] ?? "";
  return Object.fromEntries(text.split(";").filter((part) => part.includes(":")).map((part) => [part.slice(0, part.indexOf(":")).trim(), part.slice(part.indexOf(":") + 1).trim()]));
};

describe("style of a part", () => {
  for (const [name, [slot, own, draw]] of Object.entries(parts)) {
    for (const [kind, style] of [["a string", "color: red; width: 5px"], ["a string that ends in a semicolon", "color:red;width:5px;"], ["an object", { color: "red", width: "5px" }]] as [string, Style][])
      test(`${name} takes ${kind} beside its own`, async () => {
        const [bare, given] = [await styleOf(draw(undefined), slot), await styleOf(draw(style), slot)];
        assert.ok(bare[own], `${own} is not in ${JSON.stringify(bare)}`);
        assert.deepEqual(given, { ...bare, color: "red", width: "5px" });
      });

    for (const [kind, style] of [["a string", `${own}: --mine`], ["an object", { [own]: "--mine" }]] as [string, Style][])
      test(`${name} lets ${kind} win over its own`, async () => {
        assert.equal((await styleOf(draw(style), slot))[own], "--mine");
      });
  }
});
