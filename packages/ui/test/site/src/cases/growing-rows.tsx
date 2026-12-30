import type { Children } from "statosphere";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from "@statosphere/ui/alert-dialog";
import { Button } from "@statosphere/ui/button";
import { Calendar } from "@statosphere/ui/calendar";
import { Checkbox } from "@statosphere/ui/checkbox";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "@statosphere/ui/drawer";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { Input } from "@statosphere/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@statosphere/ui/sheet";
import { Switch } from "@statosphere/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";

const cities = [
  { value: "p", label: "Paris" },
  { value: "r", label: "Rome" },
];

function Frame({ onAdd, onRemove, children }: { onAdd: () => void; onRemove: () => void; children?: Children }) {
  return (
    <div>
      <button type="button" onClick={onAdd}>Add</button>
      <button type="button" onClick={onRemove}>Remove first</button>
      {children}
    </div>
  );
}

export const SelectRows = () => {
  let rows = $state<{ id: number; pick: string }[]>([]);
  let next = $state(0);
  const change = (id: number, pick: string) => (rows = rows.map((row) => (row.id === id ? { ...row, pick } : row)));
  return (
    <Frame onAdd={() => { rows = [...rows, { id: next, pick: "" }]; next += 1; }} onRemove={() => (rows = rows.slice(1))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Select items={cities} onValueChange={(value) => change(row.id, `${value}`)}>
              <SelectTrigger aria-label="City"><SelectValue placeholder="City" /></SelectTrigger>
              <SelectContent>{cities.map((city) => <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>)}</SelectContent>
            </Select>
            <output>{row.pick}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const ComboboxRows = () => {
  let rows = $state<{ id: number; pick: string }[]>([]);
  let next = $state(0);
  const change = (id: number, pick: string) => (rows = rows.map((row) => (row.id === id ? { ...row, pick } : row)));
  return (
    <Frame onAdd={() => { rows = [...rows, { id: next, pick: "" }]; next += 1; }} onRemove={() => (rows = rows.slice(1))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Combobox items={["Paris", "Rome"]} onValueChange={(value) => change(row.id, `${value}`)}>
              <ComboboxInput aria-label="City" />
              <ComboboxContent>
                <ComboboxEmpty>None</ComboboxEmpty>
                <ComboboxList children={(item) => <ComboboxItem value={item}>{item}</ComboboxItem>} />
              </ComboboxContent>
            </Combobox>
            <output>{row.pick}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const MenuRows = () => {
  let rows = $state<{ id: number; on: boolean; side: string }[]>([]);
  let next = $state(0);
  const change = (id: number, to: { on?: boolean; side?: string }) => (rows = rows.map((row) => (row.id === id ? { ...row, ...to } : row)));
  return (
    <Frame onAdd={() => { rows = [...rows, { id: next, on: false, side: "left" }]; next += 1; }} onRemove={() => (rows = rows.slice(1))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" />}>Actions</DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuCheckboxItem checked={row.on} onCheckedChange={(on) => change(row.id, { on })}>On</DropdownMenuCheckboxItem>
                <DropdownMenuRadioGroup value={row.side} onValueChange={(side) => change(row.id, { side: `${side}` })}>
                  <DropdownMenuRadioItem value="left">Left</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="right">Right</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
                <DropdownMenuItem onClick={() => (rows = rows.filter((one) => one.id !== row.id))}>Delete</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <output>{`${row.id} ${row.on} ${row.side}`}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const PopoverRows = () => {
  let rows = $state<{ id: number; pick: string }[]>([]);
  let next = $state(0);
  const change = (id: number, pick: string) => (rows = rows.map((row) => (row.id === id ? { ...row, pick } : row)));
  return (
    <Frame onAdd={() => { rows = [...rows, { id: next, pick: "start" }]; next += 1; }} onRemove={() => (rows = rows.slice(1))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Popover>
              <PopoverTrigger render={<Button variant="outline" />}>Edit</PopoverTrigger>
              <PopoverContent><Input aria-label="Name" value={row.pick} onInput={(event) => change(row.id, event.currentTarget.value)} /></PopoverContent>
            </Popover>
            <output>{row.pick}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const DateRows = () => {
  let rows = $state<{ id: number; pick: string | null }[]>([]);
  let next = $state(0);
  const change = (id: number, pick: string | null) => (rows = rows.map((row) => (row.id === id ? { ...row, pick } : row)));
  return (
    <Frame onAdd={() => { rows = [...rows, { id: next, pick: null }]; next += 1; }} onRemove={() => (rows = rows.slice(1))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Popover>
              <PopoverTrigger render={<Button variant="outline" />}>{row.pick ?? "Pick a date"}</PopoverTrigger>
              <PopoverContent><Calendar mode="single" defaultMonth="2026-03-01" selected={row.pick} onSelect={(to) => change(row.id, to)} /></PopoverContent>
            </Popover>
            <output>{row.pick ?? "none"}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const DialogRows = () => {
  let rows = $state<{ id: number; pick: string }[]>([]);
  let next = $state(0);
  const change = (id: number, pick: string) => (rows = rows.map((row) => (row.id === id ? { ...row, pick } : row)));
  return (
    <Frame onAdd={() => { rows = [...rows, { id: next, pick: "new" }]; next += 1; }} onRemove={() => (rows = rows.slice(1))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Dialog>
              <DialogTrigger render={<Button variant="outline" />}>Edit</DialogTrigger>
              <DialogContent>
                <DialogTitle>Row {row.id}</DialogTitle>
                <DialogDescription>{row.pick}</DialogDescription>
                <DialogClose render={<Button />} onClick={() => change(row.id, "saved")}>Save</DialogClose>
              </DialogContent>
            </Dialog>
            <output>{row.pick}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const OpenRows = () => {
  let rows = $state<{ id: number; open: string }[]>([]);
  let next = $state(0);
  const change = (id: number, open: string) => (rows = rows.map((row) => (row.id === id ? { ...row, open } : row)));
  return (
    <Frame onAdd={() => { rows = [...rows, { id: next, open: "" }]; next += 1; }} onRemove={() => (rows = rows.slice(1))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Dialog open={row.open === "dialog"} onOpenChange={(open) => change(row.id, open ? "dialog" : "")}>
              <DialogTrigger>Dialog</DialogTrigger>
              <DialogContent><DialogTitle>Dialog {row.id}</DialogTitle><DialogDescription>Text</DialogDescription></DialogContent>
            </Dialog>
            <Sheet open={row.open === "sheet"} onOpenChange={(open) => change(row.id, open ? "sheet" : "")}>
              <SheetTrigger>Sheet</SheetTrigger>
              <SheetContent><SheetTitle>Sheet {row.id}</SheetTitle><SheetDescription>Text</SheetDescription></SheetContent>
            </Sheet>
            <Drawer open={row.open === "drawer"} onOpenChange={(open) => change(row.id, open ? "drawer" : "")}>
              <DrawerTrigger>Drawer</DrawerTrigger>
              <DrawerContent><DrawerTitle>Drawer {row.id}</DrawerTitle><DrawerDescription>Text</DrawerDescription></DrawerContent>
            </Drawer>
            <AlertDialog open={row.open === "alert"} onOpenChange={(open) => change(row.id, open ? "alert" : "")}>
              <AlertDialogTrigger>Alert</AlertDialogTrigger>
              <AlertDialogContent><AlertDialogTitle>Alert {row.id}</AlertDialogTitle><AlertDialogDescription>Text</AlertDialogDescription><AlertDialogAction onClick={() => change(row.id, "")}>Go on</AlertDialogAction></AlertDialogContent>
            </AlertDialog>
            <button type="button" onClick={() => change(row.id, "dialog")}>From outside</button>
            <output>{row.open || "closed"}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const ControlRows = () => {
  let rows = $state<{ id: number; checked: boolean; on: boolean; text: string }[]>([]);
  let next = $state(0);
  const change = (id: number, to: { checked?: boolean; on?: boolean; text?: string }) => (rows = rows.map((row) => (row.id === id ? { ...row, ...to } : row)));
  return (
    <Frame onAdd={() => { rows = [...rows, { id: next, checked: false, on: true, text: "a" }]; next += 1; }} onRemove={() => (rows = rows.slice(1))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Checkbox aria-label="Pick" checked={row.checked} onCheckedChange={(checked) => change(row.id, { checked: checked === true })} />
            <Switch aria-label="On" checked={row.on} onCheckedChange={(on) => change(row.id, { on })} />
            <Input aria-label="Text" value={row.text} onInput={(event) => change(row.id, { text: event.currentTarget.value })} />
            <Tooltip>
              <TooltipTrigger render={<Button variant="outline" />}>Hover</TooltipTrigger>
              <TooltipContent><p>{row.text}</p></TooltipContent>
            </Tooltip>
            <output>{`${row.checked} ${row.on} ${row.text}`}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};
