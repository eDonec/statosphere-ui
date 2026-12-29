import type { Children } from "statosphere";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@statosphere/ui/context-menu";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from "@statosphere/ui/menubar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";

const rows = Array.from({ length: 40 }, (_, at) => `Row ${at + 1}`);
const Room = ({ low, dir, children }: { low?: boolean; dir?: "rtl"; children: Children }) => (
  <div dir={dir} style={{ position: "fixed", inset: "0", padding: low ? "300px 340px 0" : "100px 340px 0" }}>{children}</div>
);
const Choice = ({ low, dir }: { low?: boolean; dir?: "rtl" }) => (
  <Room low={low} dir={dir}>
    <Select items={rows.map((row) => ({ label: row, value: row }))}>
      <SelectTrigger aria-label="Row"><SelectValue /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>{rows.map((row) => <SelectItem value={row}>{row}</SelectItem>)}</SelectContent>
    </Select>
  </Room>
);
const Menu = ({ low }: { low?: boolean }) => (
  <Room low={low}>
    <DropdownMenu>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent>{rows.map((row) => <DropdownMenuItem>{row}</DropdownMenuItem>)}</DropdownMenuContent>
    </DropdownMenu>
  </Room>
);

export const SelectBelow = () => <Choice />;
export const SelectAbove = () => <Choice low />;
export const SelectRtl = () => <Choice dir="rtl" />;
export const MenuBelow = () => <Menu />;
export const MenuAbove = () => <Menu low />;
export const Bar = () => (
  <Room>
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>Open</MenubarTrigger>
        <MenubarContent>{rows.map((row) => <MenubarItem>{row}</MenubarItem>)}</MenubarContent>
      </MenubarMenu>
    </Menubar>
  </Room>
);
export const Pointer = () => (
  <Room>
    <ContextMenu>
      <ContextMenuTrigger>Open</ContextMenuTrigger>
      <ContextMenuContent>{rows.map((row) => <ContextMenuItem>{row}</ContextMenuItem>)}</ContextMenuContent>
    </ContextMenu>
  </Room>
);
export const Sub = () => (
  <Room>
    <DropdownMenu>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>{rows.map((row) => <DropdownMenuItem>{row}</DropdownMenuItem>)}</DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  </Room>
);
