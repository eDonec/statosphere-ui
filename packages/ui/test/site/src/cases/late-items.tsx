import type { Children } from "statosphere";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@statosphere/ui/accordion";
import { Command, CommandInput, CommandItem, CommandList } from "@statosphere/ui/command";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "@statosphere/ui/navigation-menu";
import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@statosphere/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";

interface Name {
  id: string;
  text: string;
}

const names: Name[] = [
  { id: "one", text: "First" },
  { id: "two", text: "Second" },
  { id: "three", text: "Third" },
];

export const Listed = () => {
  let some = $state<Name[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (some = names)}>Fill</button>
      <Command>
        <CommandInput placeholder="Listed command" />
        <CommandList>{some.map((one) => <CommandItem key={one.id} value={one.id}>{one.text}</CommandItem>)}</CommandList>
      </Command>
      <Select items={{ one: "First", two: "Second", three: "Third" }}>
        <SelectTrigger aria-label="Listed select"><SelectValue placeholder="Pick" /></SelectTrigger>
        <SelectContent>{some.map((one) => <SelectItem key={one.id} value={one.id}>{one.text}</SelectItem>)}</SelectContent>
      </Select>
      <DropdownMenu>
        <DropdownMenuTrigger>Listed menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <div>{some.map((one) => <DropdownMenuItem key={one.id}>{one.text}</DropdownMenuItem>)}</div>
          <DropdownMenuRadioGroup>{some.map((one) => <DropdownMenuRadioItem key={one.id} value={one.id}>{one.text}</DropdownMenuRadioItem>)}</DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <RadioGroup aria-label="Listed radio">{some.map((one) => <RadioGroupItem key={one.id} value={one.id} aria-label={one.text} />)}</RadioGroup>
      <ToggleGroup aria-label="Listed toggle">{some.map((one) => <ToggleGroupItem key={one.id} value={one.id}>{one.text}</ToggleGroupItem>)}</ToggleGroup>
      <Tabs>
        <TabsList>{some.map((one) => <TabsTrigger key={one.id} value={one.id}>{one.text}</TabsTrigger>)}</TabsList>
        <div>{some.map((one) => <TabsContent key={one.id} value={one.id}>{one.text}</TabsContent>)}</div>
      </Tabs>
      <Accordion>
        {some.map((one) => (
          <AccordionItem key={one.id} value={one.id}>
            <AccordionTrigger>{one.text}</AccordionTrigger>
            <AccordionContent>Text</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
};

function Frame({ onAdd, children }: { onAdd: () => void; children?: Children }) {
  return (
    <div>
      <button type="button" onClick={onAdd}>Add</button>
      {children}
    </div>
  );
}

export const CommandRow = () => {
  let rows = $state<{ id: number; said: string }[]>([]);
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, said: "" }])}>
      {rows.map((row) => (
        <section key={row.id}>
          <Command defaultValue="two" onValueChange={(said) => (rows = rows.map((one) => (one.id === row.id ? { ...one, said } : one)))}>
            <CommandInput placeholder="Search" />
            <CommandList>
              <CommandItem value="one">First</CommandItem>
              <CommandItem value="two">Second</CommandItem>
              <CommandItem value="three">Third</CommandItem>
            </CommandList>
          </Command>
          <output>{row.said}</output>
        </section>
      ))}
    </Frame>
  );
};

export const SelectRow = () => {
  let rows = $state<{ id: number }[]>([]);
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length }])}>
      {rows.map((row) => (
        <section key={row.id}>
          <Select name="pick" defaultValue="two" items={{ one: "First", two: "Second", three: "Third" }}>
            <SelectTrigger aria-label="Pick"><SelectValue placeholder="Pick" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="one">First</SelectItem>
              <SelectItem value="two">Second</SelectItem>
              <SelectItem value="three">Third</SelectItem>
            </SelectContent>
          </Select>
        </section>
      ))}
    </Frame>
  );
};

export const MenuRow = () => {
  let rows = $state<{ id: number }[]>([]);
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length }])}>
      {rows.map((row) => (
        <section key={row.id}>
          <DropdownMenu>
            <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Alpha</DropdownMenuItem>
              <DropdownMenuItem>Beta</DropdownMenuItem>
              <DropdownMenuRadioGroup defaultValue="two">
                <DropdownMenuRadioItem value="one">First</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="two">Second</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </section>
      ))}
    </Frame>
  );
};

export const NavigationRow = () => {
  let rows = $state<{ id: number }[]>([]);
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length }])}>
      {rows.map((row) => (
        <section key={row.id}>
          <NavigationMenu defaultValue="two">
            <NavigationMenuList>
              <NavigationMenuItem value="one">
                <NavigationMenuTrigger>First</NavigationMenuTrigger>
                <NavigationMenuContent><NavigationMenuLink href="#one">Panel one</NavigationMenuLink></NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem value="two">
                <NavigationMenuTrigger>Second</NavigationMenuTrigger>
                <NavigationMenuContent><NavigationMenuLink href="#two">Panel two</NavigationMenuLink></NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </section>
      ))}
    </Frame>
  );
};

export const GroupsRow = () => {
  let rows = $state<{ id: number }[]>([]);
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length }])}>
      {rows.map((row) => (
        <section key={row.id}>
          <RadioGroup aria-label="Radio" defaultValue="two">
            <RadioGroupItem value="one" aria-label="First" />
            <RadioGroupItem value="two" aria-label="Second" />
          </RadioGroup>
          <ToggleGroup aria-label="Toggle" defaultValue={["two"]}>
            <ToggleGroupItem value="one">First</ToggleGroupItem>
            <ToggleGroupItem value="two">Second</ToggleGroupItem>
          </ToggleGroup>
          <Tabs defaultValue="two">
            <TabsList>
              <TabsTrigger value="one">First</TabsTrigger>
              <TabsTrigger value="two">Second</TabsTrigger>
            </TabsList>
            <TabsContent value="one">Panel one</TabsContent>
            <TabsContent value="two">Panel two</TabsContent>
          </Tabs>
          <Accordion defaultValue={["two"]}>
            <AccordionItem value="one">
              <AccordionTrigger>Part one</AccordionTrigger>
              <AccordionContent>Text one</AccordionContent>
            </AccordionItem>
            <AccordionItem value="two">
              <AccordionTrigger>Part two</AccordionTrigger>
              <AccordionContent>Text two</AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>
      ))}
    </Frame>
  );
};
