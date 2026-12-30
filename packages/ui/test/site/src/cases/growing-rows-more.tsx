import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@statosphere/ui/accordion";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@statosphere/ui/collapsible";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@statosphere/ui/command";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@statosphere/ui/context-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@statosphere/ui/input-group";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@statosphere/ui/input-otp";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from "@statosphere/ui/menubar";
import { NativeSelect, NativeSelectOption } from "@statosphere/ui/native-select";
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "@statosphere/ui/navigation-menu";
import { Progress } from "@statosphere/ui/progress";
import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@statosphere/ui/resizable";
import { Slider } from "@statosphere/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@statosphere/ui/tabs";
import { Textarea } from "@statosphere/ui/textarea";
import { Toggle } from "@statosphere/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";
import type { Children } from "statosphere";

function Frame({ onAdd, children }: { onAdd: () => void; children?: Children }) {
  return (
    <div>
      <button type="button" onClick={onAdd}>
        Add
      </button>
      {children}
    </div>
  );
}

export const AccordionRows = () => {
  let rows = $state<{ id: number; said: string }[]>([]);
  const tell = (id: number, said: string) => (rows = rows.map((row) => (row.id === id ? { ...row, said } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, said: "" }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Accordion onValueChange={(value) => tell(row.id, `${value}`)}>
              <AccordionItem value="one">
                <AccordionTrigger>One</AccordionTrigger>
                <AccordionContent>First text</AccordionContent>
              </AccordionItem>
              <AccordionItem value="two">
                <AccordionTrigger>Two</AccordionTrigger>
                <AccordionContent>Second text</AccordionContent>
              </AccordionItem>
            </Accordion>
            <output>{row.said}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const CollapsibleRows = () => {
  let rows = $state<{ id: number; said: string }[]>([]);
  const tell = (id: number, said: string) => (rows = rows.map((row) => (row.id === id ? { ...row, said } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, said: "" }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Collapsible>
              <CollapsibleTrigger onClick={() => tell(row.id, "pressed")}>More</CollapsibleTrigger>
              <CollapsibleContent>Hidden text</CollapsibleContent>
            </Collapsible>
            <output>{row.said}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const CommandRows = () => {
  let rows = $state<{ id: number; said: string }[]>([]);
  const tell = (id: number, said: string) => (rows = rows.map((row) => (row.id === id ? { ...row, said } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, said: "" }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Command>
              <CommandInput aria-label="Search" />
              <CommandList>
                <CommandEmpty>None</CommandEmpty>
                <CommandGroup heading="Places">
                  <CommandItem onSelect={() => tell(row.id, "Paris")}>Paris</CommandItem>
                  <CommandItem onSelect={() => tell(row.id, "Rome")}>Rome</CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
            <output>{row.said}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const ContextMenuRows = () => {
  let rows = $state<{ id: number; said: string }[]>([]);
  const tell = (id: number, said: string) => (rows = rows.map((row) => (row.id === id ? { ...row, said } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, said: "" }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <ContextMenu>
              <ContextMenuTrigger>Area</ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem onClick={() => tell(row.id, "back")}>Back</ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
            <output>{row.said}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const MenubarRows = () => {
  let rows = $state<{ id: number; said: string }[]>([]);
  const tell = (id: number, said: string) => (rows = rows.map((row) => (row.id === id ? { ...row, said } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, said: "" }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Menubar>
              <MenubarMenu>
                <MenubarTrigger>File</MenubarTrigger>
                <MenubarContent>
                  <MenubarItem onClick={() => tell(row.id, "new")}>New</MenubarItem>
                </MenubarContent>
              </MenubarMenu>
              <MenubarMenu>
                <MenubarTrigger>Edit</MenubarTrigger>
                <MenubarContent>
                  <MenubarItem onClick={() => tell(row.id, "undo")}>Undo</MenubarItem>
                </MenubarContent>
              </MenubarMenu>
            </Menubar>
            <output>{row.said}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const HoverCardRows = () => {
  let rows = $state<{ id: number; said: string }[]>([]);
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, said: "" }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <HoverCard>
              <HoverCardTrigger href="#card" delay={0}>
                Card
              </HoverCardTrigger>
              <HoverCardContent>Row {row.id}</HoverCardContent>
            </HoverCard>
            <output>{row.said}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const NavigationRows = () => {
  let rows = $state<{ id: number; said: string }[]>([]);
  const tell = (id: number, said: string) => (rows = rows.map((row) => (row.id === id ? { ...row, said } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, said: "" }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <NavigationMenu>
              <NavigationMenuList>
                <NavigationMenuItem>
                  <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <NavigationMenuLink href="#start" onClick={() => tell(row.id, "start")}>
                      Start
                    </NavigationMenuLink>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
            <output>{row.said}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const ResizableRows = () => {
  let rows = $state<{ id: number; said: string }[]>([]);
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, said: "" }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <ResizablePanelGroup orientation="horizontal" style={{ width: "400px", height: "40px" }}>
              <ResizablePanel defaultSize="50%">Left</ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize="50%">Right</ResizablePanel>
            </ResizablePanelGroup>
            <output>{row.said}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const TabsRows = () => {
  let rows = $state<{ id: number; said: string }[]>([]);
  const tell = (id: number, said: string) => (rows = rows.map((row) => (row.id === id ? { ...row, said } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, said: "" }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Tabs defaultValue="a" onValueChange={(value) => tell(row.id, `${value}`)}>
              <TabsList>
                <TabsTrigger value="a">Account</TabsTrigger>
                <TabsTrigger value="b">Billing</TabsTrigger>
              </TabsList>
              <TabsContent value="a">Account text</TabsContent>
              <TabsContent value="b">Billing text</TabsContent>
            </Tabs>
            <output>{row.said}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const ChoiceRows = () => {
  let rows = $state<{ id: number; said: string }[]>([]);
  const tell = (id: number, said: string) => (rows = rows.map((row) => (row.id === id ? { ...row, said } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, said: "" }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <RadioGroup defaultValue="s" aria-label="Size" onValueChange={(value) => tell(row.id, `${value}`)}>
              <RadioGroupItem value="s" aria-label="Small" />
              <RadioGroupItem value="l" aria-label="Large" />
            </RadioGroup>
            <ToggleGroup onValueChange={(value) => tell(row.id, `${value}`)}>
              <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
              <ToggleGroupItem value="thin">Thin</ToggleGroupItem>
            </ToggleGroup>
            <Toggle onPressedChange={(on) => tell(row.id, `toggle ${on}`)}>Star</Toggle>
            <output>{row.said}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const SliderRows = () => {
  let rows = $state<{ id: number; said: string }[]>([]);
  const tell = (id: number, said: string) => (rows = rows.map((row) => (row.id === id ? { ...row, said } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, said: "" }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Slider aria-label="Volume" defaultValue={[50]} max={100} step={1} style={{ width: "200px" }} onValueChange={(value) => tell(row.id, `${value}`)} />
            <output>{row.said}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const FieldRows = () => {
  let rows = $state<{ id: number; said: string }[]>([]);
  const tell = (id: number, said: string) => (rows = rows.map((row) => (row.id === id ? { ...row, said } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, said: "" }])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <InputOTP maxLength={3} aria-label="Code" onChange={(value) => tell(row.id, value)}>
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
              </InputOTPGroup>
            </InputOTP>
            <InputGroup>
              <InputGroupInput aria-label="Site" onInput={(event) => tell(row.id, event.currentTarget.value)} />
              <InputGroupAddon>https</InputGroupAddon>
            </InputGroup>
            <Textarea aria-label="Note" value={row.said} onInput={(event) => tell(row.id, event.currentTarget.value)} />
            <NativeSelect aria-label="Unit" value={row.said} onChange={(event) => tell(row.id, event.currentTarget.value)}>
              <NativeSelectOption value="">None</NativeSelectOption>
              <NativeSelectOption value="kg">Kilo</NativeSelectOption>
            </NativeSelect>
            <Progress aria-label="Done" value={row.said.length * 10} />
            <output>{row.said}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};
