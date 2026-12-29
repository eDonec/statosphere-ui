import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";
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

const fruits = [{ id: 1, label: "apple", other: "one" }, { id: 2, label: "orange", other: "two" }, { id: 3, label: "banana", other: "three" }];

export const ComboboxFiltered = () => {
  let text = $state("");
  let value = $state<string | null>(null);
  const shown = $derived(fruits.filter((fruit) => text === value || `${fruit.label} ${fruit.other}`.includes(text)));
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
