import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@statosphere/ui/accordion";
import { Checkbox } from "@statosphere/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@statosphere/ui/collapsible";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@statosphere/ui/context-menu";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@statosphere/ui/drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { Field, FieldLabel } from "@statosphere/ui/field";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { Input } from "@statosphere/ui/input";
import { Label } from "@statosphere/ui/label";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from "@statosphere/ui/menubar";
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "@statosphere/ui/navigation-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@statosphere/ui/sheet";
import { Switch } from "@statosphere/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@statosphere/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@statosphere/ui/tooltip";

const fruits = ["Apple", "Banana"];
const choices = fruits.map((fruit) => ({ label: fruit, value: fruit }));

function Sizes({ onSize }: { onSize: (size: number) => void }) {
  return (
    <p>
      <button type="button" onClick={() => onSize(1)}>
        One
      </button>
      <button type="button" onClick={() => onSize(50)}>
        Fifty
      </button>
      <button type="button" onClick={() => onSize(100)}>
        Hundred
      </button>
      <button type="button" onClick={() => onSize(1000)}>
        Thousand
      </button>
    </p>
  );
}

export function Tooltips() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Tooltip><TooltipTrigger>Tip</TooltipTrigger><TooltipContent>About</TooltipContent></Tooltip>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HoverCards() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <HoverCard><HoverCardTrigger href="#there">Link</HoverCardTrigger><HoverCardContent>Card</HoverCardContent></HoverCard>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Popovers() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Popover><PopoverTrigger>Open</PopoverTrigger><PopoverContent>Popup</PopoverContent></Popover>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Menus() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <DropdownMenu><DropdownMenuTrigger>Open</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>One</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Menubars() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Menubar><MenubarMenu><MenubarTrigger>File</MenubarTrigger><MenubarContent><MenubarItem>New</MenubarItem></MenubarContent></MenubarMenu></Menubar>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function NavigationMenus() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <NavigationMenu><NavigationMenuList><NavigationMenuItem><NavigationMenuTrigger>More</NavigationMenuTrigger><NavigationMenuContent><NavigationMenuLink href="#there">There</NavigationMenuLink></NavigationMenuContent></NavigationMenuItem></NavigationMenuList></NavigationMenu>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Submenus() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <DropdownMenu>
              <DropdownMenuTrigger>Open</DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem>Two</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ContextMenus() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <ContextMenu><ContextMenuTrigger>Area</ContextMenuTrigger><ContextMenuContent><ContextMenuItem>One</ContextMenuItem></ContextMenuContent></ContextMenu>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Selects() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Select items={choices}><SelectTrigger><SelectValue placeholder="Fruit" /></SelectTrigger><SelectContent><SelectItem value="Apple">Apple</SelectItem></SelectContent></Select>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Comboboxes() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Combobox items={fruits}><ComboboxInput /><ComboboxContent><ComboboxList><ComboboxItem value="Apple">Apple</ComboboxItem></ComboboxList></ComboboxContent></Combobox>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Dialogs() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Dialog><DialogTrigger>Open</DialogTrigger><DialogContent><DialogTitle>Title</DialogTitle></DialogContent></Dialog>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Sheets() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Sheet><SheetTrigger>Open</SheetTrigger><SheetContent><SheetTitle>Title</SheetTitle></SheetContent></Sheet>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Drawers() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Drawer><DrawerTrigger>Open</DrawerTrigger><DrawerContent><DrawerTitle>Title</DrawerTitle></DrawerContent></Drawer>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Checkboxes() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Label><Checkbox /> Row</Label>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Switches() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Label><Switch /> Row</Label>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Radios() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <RadioGroup defaultValue="a"><Label><RadioGroupItem value="a" /> A</Label><Label><RadioGroupItem value="b" /> B</Label></RadioGroup>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Fields() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Field><FieldLabel for={`many-${row}`}>Name</FieldLabel><Input id={`many-${row}`} /></Field>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Tabbed() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Tabs defaultValue="a"><TabsList><TabsTrigger value="a">A</TabsTrigger><TabsTrigger value="b">B</TabsTrigger></TabsList><TabsContent value="a">First</TabsContent><TabsContent value="b">Second</TabsContent></Tabs>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Accordions() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Accordion><AccordionItem value="a"><AccordionTrigger>One</AccordionTrigger><AccordionContent>Text</AccordionContent></AccordionItem></Accordion>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Collapsibles() {
  let count = $state(0);
  const rows = $derived(Array.from({ length: count }, (_, row) => row));
  return (
    <div>
      <Sizes onSize={(size) => (count = size)} />
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Collapsible><CollapsibleTrigger>More</CollapsibleTrigger><CollapsibleContent>Text</CollapsibleContent></Collapsible>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ShownTogether() {
  let shown = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (shown = !shown)}>Turn</button>
      {shown && (
        <div data-testid="one">
          <Select items={choices}><SelectTrigger aria-label="One"><SelectValue /></SelectTrigger><SelectContent>{choices.map(({ label, value }) => <SelectItem value={value}>{label}</SelectItem>)}</SelectContent></Select>
        </div>
      )}
      {shown && (
        <div data-testid="two">
          <Select items={choices}><SelectTrigger aria-label="Two"><SelectValue /></SelectTrigger><SelectContent>{choices.map(({ label, value }) => <SelectItem value={value}>{label}</SelectItem>)}</SelectContent></Select>
        </div>
      )}
      {shown && (
        <div data-testid="three">
          <Combobox items={fruits}><ComboboxInput aria-label="Three" /><ComboboxContent><ComboboxList>{(fruit: string) => <ComboboxItem value={fruit}>{fruit}</ComboboxItem>}</ComboboxList></ComboboxContent></Combobox>
        </div>
      )}
      {shown && (
        <div data-testid="four">
          <Tooltip><TooltipTrigger>Four</TooltipTrigger><TooltipContent>About</TooltipContent></Tooltip>
        </div>
      )}
    </div>
  );
}

function Neighbours({ count }: { count: number }) {
  return (
    <div>
      {Array.from({ length: count }, (_, at) => (
        <>
          <Label for={`fruit-${at}`}>Fruit {at}</Label>
          <Select items={choices}><SelectTrigger id={`fruit-${at}`}><SelectValue placeholder="Fruit" /></SelectTrigger><SelectContent><SelectItem value="Apple">Apple</SelectItem></SelectContent></Select>
          <Label for={`other-${at}`}>Other {at}</Label>
          <Combobox items={fruits}><ComboboxInput id={`other-${at}`} /><ComboboxContent><ComboboxList><ComboboxItem value="Apple">Apple</ComboboxItem></ComboboxList></ComboboxContent></Combobox>
        </>
      ))}
    </div>
  );
}

export function FixedFifty() {
  return <Neighbours count={50} />;
}

export function FixedHundred() {
  return <Neighbours count={100} />;
}

export function RowsApart() {
  let rows = $state<number[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (rows = [...rows, rows.length])}>Add</button>
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <Combobox items={fruits} name={`fruit-${row}`}><ComboboxInput /><ComboboxContent><ComboboxList><ComboboxItem value="Apple">Apple</ComboboxItem></ComboboxList></ComboboxContent></Combobox>
            <Select items={choices} name={`other-${row}`}><SelectTrigger><SelectValue placeholder="Fruit" /></SelectTrigger><SelectContent><SelectItem value="Apple">Apple</SelectItem></SelectContent></Select>
          </li>
        ))}
      </ul>
    </div>
  );
}
