import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { render } from "statosphere/test";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@statosphere/ui/accordion";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "@statosphere/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@statosphere/ui/avatar";
import { Collapsible, CollapsibleContent } from "@statosphere/ui/collapsible";
import { Combobox, ComboboxChip, ComboboxChips, ComboboxContent, ComboboxEmpty, ComboboxGroup, ComboboxInput, ComboboxLabel, ComboboxList, ComboboxTrigger } from "@statosphere/ui/combobox";
import { ContextMenu, ContextMenuContent, ContextMenuGroup, ContextMenuItem, ContextMenuLabel } from "@statosphere/ui/context-menu";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@statosphere/ui/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@statosphere/ui/popover";
import { Progress } from "@statosphere/ui/progress";
import { Select, SelectContent, SelectGroup, SelectLabel, SelectScrollDownButton, SelectScrollUpButton } from "@statosphere/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@statosphere/ui/sheet";
import { Tabs, TabsList } from "@statosphere/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";
import { Toast, ToastContent, ToastDescription, ToastTitle } from "@statosphere/ui/toast";
import { conformance } from "./conformance";

type Wrap = (part: JSX.Element) => JSX.Element;

const inDialog: Wrap = (part) => <Dialog>{part}</Dialog>;
const inDialogContent: Wrap = (part) => (
  <Dialog>
    <DialogContent showCloseButton={false}>{part}</DialogContent>
  </Dialog>
);
const inAlert: Wrap = (part) => (
  <AlertDialog>
    <AlertDialogContent>{part}</AlertDialogContent>
  </AlertDialog>
);
const inSheet: Wrap = (part) => (
  <Sheet>
    <SheetContent showCloseButton={false}>{part}</SheetContent>
  </Sheet>
);
const inDrawer: Wrap = (part) => (
  <Drawer>
    <DrawerContent>{part}</DrawerContent>
  </Drawer>
);
const inPopover: Wrap = (part) => <Popover>{part}</Popover>;
const inPopoverContent: Wrap = (part) => (
  <Popover>
    <PopoverContent>{part}</PopoverContent>
  </Popover>
);
const inMenu: Wrap = (part) => <DropdownMenu>{part}</DropdownMenu>;
const inMenuContent: Wrap = (part) => (
  <DropdownMenu>
    <DropdownMenuContent>{part}</DropdownMenuContent>
  </DropdownMenu>
);
const inMenuGroup: Wrap = (part) => inMenuContent(<DropdownMenuGroup>{part}</DropdownMenuGroup>);
const inContextMenu: Wrap = (part) => (
  <ContextMenu>
    <ContextMenuContent>{part}</ContextMenuContent>
  </ContextMenu>
);
const inContextGroup: Wrap = (part) => inContextMenu(<ContextMenuGroup>{part}</ContextMenuGroup>);
const inSelect: Wrap = (part) => <Select>{part}</Select>;
const inSelectContent: Wrap = (part) => (
  <Select>
    <SelectContent>{part}</SelectContent>
  </Select>
);
const inSub: Wrap = (part) => inMenuContent(<DropdownMenuSub>{part}</DropdownMenuSub>);
const inCombobox: Wrap = (part) => (
  <Combobox>
    <ComboboxInput />
    {part}
  </Combobox>
);
const inComboboxContent: Wrap = (part) => inCombobox(<ComboboxContent>{part}</ComboboxContent>);
const inComboboxList: Wrap = (part) => inComboboxContent(<ComboboxList>{part}</ComboboxList>);
const inAccordion: Wrap = (part) => (
  <Accordion>
    <AccordionItem value="a">
      <AccordionTrigger>A</AccordionTrigger>
      {part}
    </AccordionItem>
  </Accordion>
);
const inSelectGroup: Wrap = (part) => inSelectContent(<SelectGroup>{part}</SelectGroup>);

conformance("DialogTrigger", DialogTrigger, { wrap: inDialog });
conformance("DialogContent", DialogContent, { wrap: inDialog, props: { showCloseButton: false } });
conformance("DialogClose", DialogClose, { wrap: inDialogContent });
conformance("DialogTitle", DialogTitle, { wrap: inDialogContent });
conformance("DialogDescription", DialogDescription, { wrap: inDialogContent });
conformance("AlertDialogTitle", AlertDialogTitle, { wrap: inAlert });
conformance("AlertDialogDescription", AlertDialogDescription, { wrap: inAlert });
conformance("SheetTitle", SheetTitle, { wrap: inSheet });
conformance("SheetDescription", SheetDescription, { wrap: inSheet });
conformance("DrawerContent", DrawerContent, { wrap: inDrawer });
conformance("DrawerTitle", DrawerTitle, { wrap: inDrawer });
conformance("DrawerDescription", DrawerDescription, { wrap: inDrawer });
conformance("PopoverTrigger", PopoverTrigger, { wrap: inPopover });
conformance("PopoverContent", PopoverContent, { wrap: inPopover });
conformance("PopoverTitle", PopoverTitle, { wrap: inPopoverContent });
conformance("PopoverDescription", PopoverDescription, { wrap: inPopoverContent });
conformance("HoverCardTrigger", HoverCardTrigger, { wrap: (part) => <HoverCard>{part}</HoverCard> });
conformance("TooltipTrigger", TooltipTrigger, { wrap: (part) => <Tooltip>{part}</Tooltip> });
conformance("DropdownMenuTrigger", DropdownMenuTrigger, { wrap: inMenu });
conformance("DropdownMenuItem", DropdownMenuItem, { wrap: inMenuContent });
conformance("DropdownMenuGroup", DropdownMenuGroup, { wrap: inMenuContent });
conformance("DropdownMenuLabel", DropdownMenuLabel, { wrap: inMenuGroup });
conformance("ContextMenuItem", ContextMenuItem, { wrap: inContextMenu });
conformance("ContextMenuGroup", ContextMenuGroup, { wrap: inContextMenu });
conformance("ContextMenuLabel", ContextMenuLabel, { wrap: inContextGroup });
conformance("SelectContent", SelectContent, { wrap: inSelect });
conformance("SelectGroup", SelectGroup, { wrap: inSelectContent });
conformance("SelectLabel", SelectLabel, { wrap: inSelectGroup });
conformance("SelectScrollUpButton", SelectScrollUpButton, { wrap: inSelectContent });
conformance("SelectScrollDownButton", SelectScrollDownButton, { wrap: inSelectContent });
conformance("HoverCardContent", HoverCardContent, { wrap: (part) => <HoverCard>{part}</HoverCard> });
conformance("TooltipContent", TooltipContent, { wrap: (part) => <Tooltip>{part}</Tooltip> });
conformance("DropdownMenuContent", DropdownMenuContent, { wrap: inMenu });
conformance("DropdownMenuSubTrigger", DropdownMenuSubTrigger, { wrap: inSub });
conformance("DropdownMenuSubContent", DropdownMenuSubContent, { wrap: inSub });
conformance("ContextMenuContent", ContextMenuContent, { wrap: (part) => <ContextMenu>{part}</ContextMenu> });
conformance("AccordionContent", AccordionContent, { wrap: inAccordion, inner: "cn-accordion-content-inner" });
conformance("CollapsibleContent", CollapsibleContent, { wrap: (part) => <Collapsible>{part}</Collapsible> });
conformance("TabsList", TabsList, { wrap: (part) => <Tabs>{part}</Tabs> });
conformance("ComboboxContent", ComboboxContent, { wrap: inCombobox });
conformance("ComboboxList", ComboboxList, { wrap: inComboboxContent });
conformance("ComboboxEmpty", ComboboxEmpty, { wrap: inComboboxContent });
conformance("ComboboxGroup", ComboboxGroup, { wrap: inComboboxList });
conformance("ComboboxLabel", ComboboxLabel, { wrap: (part) => inComboboxList(<ComboboxGroup>{part}</ComboboxGroup>) });
conformance("ComboboxChips", ComboboxChips, { wrap: (part) => <Combobox multiple>{part}</Combobox> });
conformance("ComboboxChip", ComboboxChip, { wrap: (part) => <Combobox multiple><ComboboxChips>{part}</ComboboxChips></Combobox> });
conformance("AvatarImage", AvatarImage, { wrap: (part) => <Avatar>{part}</Avatar> });
conformance("AvatarFallback", AvatarFallback, { wrap: (part) => <Avatar>{part}</Avatar> });
conformance("Progress", Progress, { props: { value: 30 } });
conformance("Toast", Toast, { props: { toast: { id: "a" } } });
conformance("ToastContent", ToastContent);
conformance("ToastTitle", ToastTitle);
conformance("ToastDescription", ToastDescription);
conformance("ComboboxTrigger", ComboboxTrigger, { wrap: (part) => <Combobox>{part}</Combobox> });

describe("ComboboxEmpty", () => {
  test("is the element that a render writes, with its role and its text", async () => {
    const { html } = await render(inComboboxContent(<ComboboxEmpty render={(props) => <p {...props} data-testid="custom-empty" />}>No results</ComboboxEmpty>));
    assert.match(html, /<p (?=[^>]*role="status")(?=[^>]*data-testid="custom-empty")[^>]*>No results<\/p>/);
    assert.equal(html.match(/role="status"/g)?.length, 1);
  });
});
