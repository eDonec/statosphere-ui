import { expect, test } from "./support.ts";

const shown = {
  Alone: ["Avatar", "Badge", "BreadcrumbLink", "Button", "Item", "ScrollArea", "ProgressTrack", "Toggle", "Separator", "ButtonGroupText", "ProgressLabel", "ProgressValue", "AccordionTrigger", "CollapsibleTrigger", "NavigationMenuList", "NavigationMenuItem", "NavigationMenuTrigger", "NavigationMenuLink", "TabsTrigger", "TooltipTrigger", "HoverCardTrigger"],
  Side: ["SidebarGroupLabel", "SidebarGroupAction", "SidebarMenuButton", "Tipped", "TippedByProps", "SidebarMenuAction", "SidebarMenuSubButton"],
  Openers: ["DialogTrigger", "AlertDialogTrigger", "SheetTrigger", "DrawerTrigger", "PopoverTrigger", "DropdownMenuTrigger", "MenubarTrigger", "ContextMenuTrigger", "ComboboxTrigger"],
};
const hidden = {
  Alone: ["AccordionContent"],
  Frames: ["Menubar", "NavigationMenuContent", "ComboboxList", "ComboboxListAlone", "Sidebar", "FixedSidebar"],
  Openers: ["DialogTitle", "DialogDescription", "DialogClose", "AlertDialogTitle", "AlertDialogDescription", "AlertDialogCancel", "SheetTitle", "SheetDescription", "SheetClose", "DrawerTitle", "DrawerDescription", "DrawerClose", "PopoverTitle", "PopoverDescription", "DropdownMenuGroup", "DropdownMenuItem", "DropdownMenuSeparator", "ContextMenuItem", "SelectItem", "SelectSeparator", "ComboboxEmpty", "ComboboxItem", "ComboboxSeparator"],
};
const withoutElement = ["Button", "Toggle", "Sidebar", "FixedSidebar"];
const takesButton = ["CollapsibleTrigger", "NavigationMenuTrigger", "TabsTrigger", "TooltipTrigger", "SidebarGroupAction", "SidebarMenuButton", "Tipped", "TippedByProps", "SidebarMenuAction", "DialogTrigger", "DialogClose", "AlertDialogTrigger", "AlertDialogCancel", "SheetTrigger", "SheetClose", "DrawerTrigger", "DrawerClose", "PopoverTrigger", "DropdownMenuTrigger", "MenubarTrigger", "ComboboxTrigger"];

const options = [
  { name: "without render", page: "Own", takes: () => true },
  { name: "with an element in render", page: "Element", takes: (part: string) => !withoutElement.includes(part) },
  { name: "with a Button in render", page: "Part", takes: (part: string) => takesButton.includes(part) },
];

for (const option of options)
  test.describe(`one click runs the handler of the page once, ${option.name}`, () => {
    for (const [page, parts] of Object.entries(shown))
      for (const part of parts.filter(option.takes))
        test(part, async ({ page: view, visit, calls }) => {
          await visit(`handlers/${page}${option.page}`);
          await view.getByTestId(part).click();
          await expect.poll(() => calls(part)).toHaveLength(1);
        });

    test("SelectTrigger, with Enter, as its list covers it before the button of the mouse is up", async ({ page: view, visit, calls }) => {
      await visit(`handlers/Openers${option.page}`);
      await view.getByTestId("SelectTrigger").press("Enter");
      await expect.poll(() => calls("SelectTrigger")).toHaveLength(1);
    });

    for (const [page, parts] of Object.entries(hidden))
      for (const part of parts.filter(option.takes))
        test(part, async ({ page: view, visit, calls }) => {
          await visit(`handlers/${page}${option.page}`);
          await view.getByTestId(part).dispatchEvent("click");
          await expect.poll(() => calls(part)).toHaveLength(1);
        });
  });

test.describe("a part that has no handler and returns early follows the state it is given", () => {
  for (const part of ["SidebarMenuButton", "Tipped", "TippedByProps", "Sidebar", "FixedSidebar", "ComboboxList", "ComboboxListAlone"])
    test(part, async ({ page, visit }) => {
      await visit("handlers/Following");
      const element = page.getByTestId(part);
      await expect(element).toHaveAttribute("aria-pressed", "false");
      await page.getByTestId("Turn").dispatchEvent("click");
      await expect(element).toHaveAttribute("aria-pressed", "true");
      if (part.startsWith("SidebarMenu") || part.startsWith("Tipped")) await expect(element).toHaveAttribute("data-active", "");
      await page.getByTestId("Turn").dispatchEvent("click");
      await expect(element).toHaveAttribute("aria-pressed", "false");
    });
});
