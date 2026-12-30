import type { Children } from "statosphere";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@statosphere/ui/collapsible";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@statosphere/ui/input-otp";
import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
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
  let rows = $state<{ id: number; held: string | null }[]>([]);
  const hold = (id: number, held: string | null) => (rows = rows.map((row) => (row.id === id ? { ...row, held } : row)));
  return (
    <Frame onAdd={() => (rows = [...rows, { id: rows.length, held: rows.length ? "r" : null }])} onSet={() => (rows = rows.map((row) => ({ ...row, held: row.held === "o" ? null : "o" })))}>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Select items={cities} value={row.held} onValueChange={(held) => hold(row.id, held)}>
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
