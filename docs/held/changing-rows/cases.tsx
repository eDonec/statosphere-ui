import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";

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
