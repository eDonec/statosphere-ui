import type { Children } from "statosphere";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@statosphere/ui/accordion";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@statosphere/ui/collapsible";
import { Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger, ComboboxValue } from "@statosphere/ui/combobox";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@statosphere/ui/input-otp";
import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Slider } from "@statosphere/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@statosphere/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";

function Frame({ onAdd, onSet, children }: { onAdd: () => void; onSet: () => void; children?: Children }) {
  return (
    <div>
      <button type="button" onClick={onAdd}>Add</button>
      <button type="button" onClick={onSet}>Set all</button>
      {children}
    </div>
  );
}

export const RadioHeld = () => {
  let rows = $state<{ id: number; held: string }[]>([]);
  const hold = (id: number, held: string) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: rows.length ? "b" : "a" }])} onSet={() => (rows = rows.map((row) => ({ ...row, held: "c" })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <RadioGroup aria-label="Letter" value={row.held} onValueChange={(held) => hold(row.id, `${held}`)}>
              <RadioGroupItem value="a" aria-label="A" />
              <RadioGroupItem value="b" aria-label="B" />
              <RadioGroupItem value="c" aria-label="C" />
            </RadioGroup>
            <output>{row.held}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const TabsHeld = () => {
  let rows = $state<{ id: number; held: string }[]>([]);
  const hold = (id: number, held: string) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: rows.length ? "b" : "a" }])} onSet={() => (rows = rows.map((row) => ({ ...row, held: "c" })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Tabs value={row.held} onValueChange={(held) => hold(row.id, `${held}`)}>
              <TabsList>
                <TabsTrigger value="a">A</TabsTrigger>
                <TabsTrigger value="b">B</TabsTrigger>
                <TabsTrigger value="c">C</TabsTrigger>
              </TabsList>
              <TabsContent value="a">Text a</TabsContent>
              <TabsContent value="b">Text b</TabsContent>
              <TabsContent value="c">Text c</TabsContent>
            </Tabs>
            <output>{row.held}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const CollapsibleHeld = () => {
  let rows = $state<{ id: number; held: boolean }[]>([]);
  const hold = (id: number, held: boolean) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: rows.length > 0 }])} onSet={() => (rows = rows.map((row) => ({ ...row, held: true })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Collapsible open={row.held} onOpenChange={(held) => hold(row.id, held)}>
              <CollapsibleTrigger>More</CollapsibleTrigger>
              <CollapsibleContent>Hidden text</CollapsibleContent>
            </Collapsible>
            <output>{`${row.held}`}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const ToggleGroupHeld = () => {
  let rows = $state<{ id: number; held: string[] }[]>([]);
  const hold = (id: number, held: string[]) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: rows.length ? ["b"] : ["a"] }])} onSet={() => (rows = rows.map((row) => ({ ...row, held: ["c"] })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <ToggleGroup value={row.held} onValueChange={(held) => hold(row.id, held)}>
              <ToggleGroupItem value="a">A</ToggleGroupItem>
              <ToggleGroupItem value="b">B</ToggleGroupItem>
              <ToggleGroupItem value="c">C</ToggleGroupItem>
            </ToggleGroup>
            <output>{row.held.join("")}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const OtpHeld = () => {
  let rows = $state<{ id: number; held: string }[]>([]);
  const hold = (id: number, held: string) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: rows.length ? "12" : "" }])} onSet={() => (rows = rows.map((row) => ({ ...row, held: "987" })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <InputOTP maxLength={3} aria-label="Code" value={row.held} onChange={(held) => hold(row.id, held)}>
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
              </InputOTPGroup>
            </InputOTP>
            <output>{row.held}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const ComboboxBetween = () => {
  let rows = $state<{ id: number; held: string }[]>([]);
  const hold = (id: number, held: string) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: "" }])} onSet={() => (rows = [])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Combobox items={["Paris", "Rome"]} onValueChange={(held) => hold(row.id, `${held}`)}>
              <ComboboxInput aria-label="City" />
              <ComboboxContent>
                <ComboboxList>{(item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList>
              </ComboboxContent>
            </Combobox>
            <output>{row.held}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

const cities = [
  { value: "p", label: "Paris" },
  { value: "r", label: "Rome" },
  { value: "o", label: "Oslo" },
];

export const SelectHeld = () => {
  let rows = $state<{ id: number; held: string | null; open: boolean }[]>([]);
  const hold = (id: number, held: string | null) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: rows.length ? "r" : null, open: rows.length === 3 }])} onSet={() => (rows = rows.map((row) => ({ ...row, held: row.held === "o" ? null : "o" })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Select items={cities} value={row.held} defaultOpen={row.open} onValueChange={(held) => hold(row.id, held)}>
              <SelectTrigger aria-label="City">
                <SelectValue placeholder="Pick a city" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="p">Paris</SelectItem>
                <SelectItem value="r">Rome</SelectItem>
                <SelectItem value="o">Oslo</SelectItem>
              </SelectContent>
            </Select>
            <output>{row.held ?? "none"}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const SelectManyHeld = () => {
  let rows = $state<{ id: number; held: string[] }[]>([]);
  const hold = (id: number, held: string[]) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: rows.length ? ["r", "p"] : [] }])} onSet={() => (rows = rows.map((row) => ({ ...row, held: ["o"] })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Select multiple items={cities} value={row.held} onValueChange={(held) => hold(row.id, held as string[])}>
              <SelectTrigger aria-label="City">
                <SelectValue placeholder="Pick cities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="p">Paris</SelectItem>
                <SelectItem value="r">Rome</SelectItem>
                <SelectItem value="o">Oslo</SelectItem>
              </SelectContent>
            </Select>
            <output>{row.held.join("")}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

const places = [
  { id: "p", name: "Paris" },
  { id: "r", name: "Rome" },
  { id: "o", name: "Oslo" },
];
type Place = (typeof places)[number];

export const ComboboxHeld = () => {
  let rows = $state<{ id: number; held: Place | null; open: boolean }[]>([]);
  const hold = (id: number, held: Place | null) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: rows.length ? { id: "r", name: "Rome" } : null, open: rows.length === 2 }])} onSet={() => (rows = rows.map((row) => ({ ...row, held: row.held?.id === "o" ? null : { id: "o", name: "Oslo" } })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Combobox items={places} itemToStringLabel={(place) => place.name} itemToStringValue={(place) => place.id} value={row.held} defaultOpen={row.open} onValueChange={(held) => hold(row.id, held)}>
              <ComboboxInput aria-label="City" showClear />
              <ComboboxContent>
                <ComboboxList>{(place) => <ComboboxItem key={place.id} value={place}>{place.name}</ComboboxItem>}</ComboboxList>
              </ComboboxContent>
            </Combobox>
            <output>{row.held ? row.held.id : "none"}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const ComboboxTextHeld = () => {
  let rows = $state<{ id: number; held: string | null }[]>([]);
  const hold = (id: number, held: string | null) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: rows.length ? "Rome" : null }])} onSet={() => (rows = rows.map((row) => ({ ...row, held: row.held === "Oslo" ? null : "Oslo" })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Combobox items={["Paris", "Rome", "Oslo"]} value={row.held} onValueChange={(held) => hold(row.id, held)}>
              <ComboboxTrigger aria-label="City">
                <ComboboxValue placeholder="Pick a city" />
              </ComboboxTrigger>
              <ComboboxContent>
                <ComboboxInput aria-label="Search" />
                <ComboboxList>{(item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList>
              </ComboboxContent>
            </Combobox>
            <output>{row.held ?? "none"}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const ComboboxChipsBetween = () => {
  let rows = $state<{ id: number; held: string[] }[]>([]);
  const hold = (id: number, held: string[]) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: [] }])} onSet={() => (rows = [])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Combobox multiple items={["Paris", "Rome", "Oslo"]} defaultValue={["Rome"]} onValueChange={(held) => hold(row.id, held)}>
              <ComboboxChips>
                <ComboboxValue>
                  {(held) => (
                    <>
                      {held.map((one: string) => (
                        <ComboboxChip key={one}>{one}</ComboboxChip>
                      ))}
                      <ComboboxChipsInput aria-label="City" />
                    </>
                  )}
                </ComboboxValue>
              </ComboboxChips>
              <ComboboxContent>
                <ComboboxList>{(item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList>
              </ComboboxContent>
            </Combobox>
            <output>{row.held.join(" ")}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const AccordionHeld = () => {
  let rows = $state<{ id: number; held: string[] }[]>([]);
  const hold = (id: number, held: string[]) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: rows.length ? ["b"] : [] }])} onSet={() => (rows = rows.map((row) => ({ ...row, held: ["a"] })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Accordion value={row.held} onValueChange={(held) => hold(row.id, held as string[])}>
              <AccordionItem value="a">
                <AccordionTrigger>A</AccordionTrigger>
                <AccordionContent>Text a</AccordionContent>
              </AccordionItem>
              <AccordionItem value="b">
                <AccordionTrigger>B</AccordionTrigger>
                <AccordionContent>Text b</AccordionContent>
              </AccordionItem>
            </Accordion>
            <output>{row.held.join("")}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const AccordionTold = () => {
  let rows = $state<{ id: number; begins: string[]; told: string }[]>([]);
  const tell = (id: number, open: boolean) => (rows = rows.map((row) => (row.id === id ? { ...row, told: `${row.told}${open ? "open " : "closed "}` } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, begins: rows.length ? ["a"] : [], told: "" }])} onSet={() => (rows = [])}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Accordion defaultValue={row.begins}>
              <AccordionItem value="a" onOpenChange={(open) => tell(row.id, open)}>
                <AccordionTrigger>A</AccordionTrigger>
                <AccordionContent>Text a</AccordionContent>
              </AccordionItem>
            </Accordion>
            <output>{row.told}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

export const SliderHeld = () => {
  let rows = $state<{ id: number; held: number[] }[]>([]);
  const hold = (id: number, held: number[]) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: rows.length ? [20, 60] : [40] }])} onSet={() => (rows = rows.map((row) => ({ ...row, held: row.held.map((_, at) => 10 + at * 70) })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Slider class="w-60" aria-label="Volume" value={row.held} onValueChange={(held) => hold(row.id, held as number[])} />
            <output>{row.held.join(" ")}</output>
          </li>
        ))}
      </ul>
    </Frame>
  );
};
