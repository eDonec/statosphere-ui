import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger, ComboboxValue } from "@statosphere/ui/combobox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { record } from "../record";

export const SelectRemoved = () => {
  let items = $state(["a", "b", "c"]);
  let value = $state<string | null>("c");
  return (
    <div>
      <Select value={value} onValueChange={(next) => { record("value", next); value = next; }}>
        <SelectTrigger aria-label="Letter"><SelectValue /></SelectTrigger>
        <SelectContent>{items.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
      </Select>
      <button type="button" onClick={() => (items = items.filter((item) => item !== "c"))}>Remove c</button>
      <button type="button" onClick={() => (items = items.filter((item) => item !== "b"))}>Remove b</button>
    </div>
  );
};

const rows = (group: string) => Array.from({ length: 40 }, (_, at) => `${group}-${at}`);

export const SelectReplaced = () => {
  let items = $state(rows("a"));
  let value = $state<string | null>(null);
  let open = $state(false);
  return (
    <div style={{ "padding-top": "120px", "padding-left": "32px" }}>
      <button type="button" onClick={() => { items = rows("b"); value = null; }}>Replace</button>
      <button type="button" onClick={() => { items = rows("b"); value = null; open = true; }}>Replace and open</button>
      <button type="button" onClick={() => { items = rows("b"); open = true; }}>Replace, keep and open</button>
      <Select value={value} onValueChange={(next) => (value = next)} open={open} onOpenChange={(next) => (open = next)}>
        <SelectTrigger aria-label="Row" style={{ width: "160px", height: "36px" }}><SelectValue placeholder="Pick one" /></SelectTrigger>
        <SelectContent style={{ "max-height": "none", "min-height": "100px" }}>{items.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
};

export const ComboboxReversed = () => {
  let text = $state("");
  const shown = $derived(text ? ["Zucchini", "Banana", "Apple"] : ["Apple", "Banana", "Zucchini"]);
  return (
    <div>
      <Combobox autoHighlight filter={null} inputValue={text} onInputValueChange={(next) => (text = next)} onItemHighlighted={(next) => record("highlight", next)}>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent><ComboboxList>{shown.map((fruit) => <ComboboxItem key={fruit} value={fruit}>{fruit}</ComboboxItem>)}</ComboboxList></ComboboxContent>
      </Combobox>
    </div>
  );
};

interface Country {
  code: string;
  label: string;
}

const countries: Country[] = [
  { code: "ca", label: "Canada" },
  { code: "us", label: "United States" },
];
const compared = (item: Country, value: Country) => {
  record("compare", item, value);
  return item.code === value.code;
};

export const ComboboxLoaded = () => {
  let items = $state<Country[]>([]);
  $effect(() => {
    const change = () => (items = countries);
    addEventListener("change-rows", change);
    return () => removeEventListener("change-rows", change);
  });
  return (
    <div>
      <Combobox value={countries[0]!} inputValue="" filter={null} itemToStringLabel={(item) => item.label} isItemEqualToValue={compared}>
        <ComboboxInput aria-label="Country" />
        <ComboboxContent>
          <ComboboxList>{items.map((item) => <ComboboxItem key={item.code} value={item}>{item.label}</ComboboxItem>)}</ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
};

export const ComboboxLoadedInside = () => {
  let items = $state<Country[]>([]);
  let value = $state<Country | null>(null);
  let text = $state("");
  $effect(() => {
    const change = () => (items = countries);
    addEventListener("change-rows", change);
    return () => removeEventListener("change-rows", change);
  });
  return (
    <div>
      <Combobox
        value={value}
        onValueChange={(next) => (value = value?.code === next?.code ? null : next)}
        inputValue={text}
        onInputValueChange={(next) => (text = next)}
        filter={null}
        itemToStringLabel={(item) => item.label}
        isItemEqualToValue={(item, picked) => item.code === picked.code}
      >
        <ComboboxTrigger aria-label="Country">Open</ComboboxTrigger>
        <ComboboxContent>
          <ComboboxInput showTrigger={false} aria-label="Search" />
          <ComboboxEmpty>No countries found.</ComboboxEmpty>
          <ComboboxList>{items.map((item) => <ComboboxItem key={item.code} value={item}>{item.label}</ComboboxItem>)}</ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
};

export const ComboboxEmptied = () => {
  let items = $state(["Apple", "Banana"]);
  $effect(() => {
    const change = () => (items = []);
    addEventListener("change-rows", change);
    return () => removeEventListener("change-rows", change);
  });
  return (
    <div>
      <Combobox defaultOpen filter={null}>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent>
          <ComboboxEmpty>None</ComboboxEmpty>
          <ComboboxList>{items.map((item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>)}</ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
};

export const ComboboxRowsOnly = () => {
  let value = $state<string | null>(null);
  return (
    <Combobox filter={null} value={value} onValueChange={(next) => (value = next)}>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxContent>
        <ComboboxList>{["Apple", "Banana", "Cherry"].map((item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>)}</ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
};

interface Letter {
  value: string;
  label: string;
}

const letters: Letter[] = [
  { value: "a", label: "Apple" },
  { value: "b", label: "Banana" },
];
const renamed: Letter[] = [
  { value: "a", label: "Apricot" },
  { value: "b", label: "Banana" },
  { value: "c", label: "Cherry" },
];
const renamedAgain: Letter[] = [
  { value: "a", label: "Ambrosia" },
  { value: "b", label: "Blue Java" },
  { value: "c", label: "Clementine" },
];

export const ComboboxRenamed = () => {
  let items = $state(letters);
  let value = $state<Letter | null>(letters[0]!);
  return (
    <div>
      <button type="button" onClick={() => { items = renamed; value = renamed[0]!; }}>Rename</button>
      <button type="button" onClick={() => { items = renamedAgain; value = renamedAgain[0]!; }}>Rename again</button>
      <Combobox value={value} onValueChange={(next) => (value = next)} filter={null}>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent>
          <ComboboxList>{items.map((item) => <ComboboxItem key={item.value} value={item}>{item.label}</ComboboxItem>)}</ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
};

export const ComboboxRenamedInside = () => {
  let items = $state(letters);
  let value = $state<Letter | null>(letters[0]!);
  return (
    <div>
      <button type="button" onClick={() => (items = renamed)}>Rename</button>
      <button type="button" onClick={() => (value = renamed[2]!)}>Choose c</button>
      <button type="button" onClick={() => (value = null)}>Clear</button>
      <Combobox value={value} onValueChange={(next) => (value = next)} filter={null}>
        <ComboboxTrigger aria-label="Fruit"><ComboboxValue /></ComboboxTrigger>
        <ComboboxContent>
          <ComboboxInput showTrigger={false} aria-label="Search" />
          <ComboboxList>{items.map((item) => <ComboboxItem key={item.value} value={item}>{item.label}</ComboboxItem>)}</ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
};

export const ComboboxTextLate = () => {
  let items = $state<string[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (items = ["apple", "banana", "bread"])}>Load</button>
      <button type="button" onClick={() => (items = ["banana"])}>Load one</button>
      <Combobox value="banana" filter={null}>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent>
          <ComboboxList>{items.map((item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>)}</ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
};

const foods = [{ id: 1, label: "apple", other: "one" }, { id: 2, label: "orange", other: "two" }, { id: 3, label: "banana", other: "three" }];

export const ComboboxFiltered = () => {
  let text = $state("");
  let value = $state<string | null>(null);
  const shown = $derived(foods.filter((fruit) => text === value || `${fruit.label} ${fruit.other}`.includes(text)));
  return (
    <div>
      <Combobox filter={null} inputValue={text} onInputValueChange={(next) => (text = next)} value={value} onValueChange={(next) => (value = next)}>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent>
          <ComboboxEmpty>None</ComboboxEmpty>
          <ComboboxList>{shown.map((fruit) => <ComboboxItem key={fruit.id} value={fruit.label}>{fruit.label}</ComboboxItem>)}</ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
};
