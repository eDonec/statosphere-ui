import type { Children } from "statosphere";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger, ContextMenuTrigger } from "@statosphere/ui/context-menu";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { MenuColor } from "@statosphere/ui/lib/menu-color";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSub, MenubarSubContent, MenubarSubTrigger, MenubarTrigger } from "@statosphere/ui/menubar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";

const Popups = () => (
  <>
    <DropdownMenu>
      <DropdownMenuTrigger>Dropdown</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>One</DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Two</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
    <ContextMenu>
      <ContextMenuTrigger>Area</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>One</ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem>Two</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>One</MenubarItem>
          <MenubarSub>
            <MenubarSubTrigger>More</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>Two</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
    <Select>
      <SelectTrigger aria-label="Fruit">
        <SelectValue placeholder="Choose" />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        <SelectItem value="apple">Apple</SelectItem>
      </SelectContent>
    </Select>
    <Combobox>
      <ComboboxInput aria-label="City" />
      <ComboboxContent>
        <ComboboxList>
          <ComboboxItem value="Rome">Rome</ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  </>
);

const Colored = ({ color, children }: { color: "default" | "inverted" | "default-translucent" | "inverted-translucent"; children: Children }) => (
  <MenuColor.Provider value={color}>{children}</MenuColor.Provider>
);

export const Unset = () => <Popups />;
export const Default = () => <Colored color="default"><Popups /></Colored>;
export const Inverted = () => <Colored color="inverted"><Popups /></Colored>;
export const Translucent = () => <Colored color="default-translucent"><Popups /></Colored>;
export const InvertedTranslucent = () => <Colored color="inverted-translucent"><Popups /></Colored>;
