import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@statosphere/ui/combobox";
import { record } from "../record";

interface Food {
  id: number;
  label: string;
  also: string;
}

const foods: Food[] = [
  { id: 1, label: "apple", also: "one" },
  { id: 2, label: "orange", also: "two" },
  { id: 3, label: "banana", also: "three" },
];
const fruits = ["Apple", "Banana", "Zucchini"];

export function ByPage() {
  let text = $state("");
  const shown = $derived(foods.filter(({ label, also }) => `${label} ${also}`.includes(text)));
  return (
    <div>
      <Combobox items={foods} filter={null} inputValue={text} onInputValueChange={(next) => (text = next)} itemToStringLabel={(food) => food.label} itemToStringValue={(food) => `${food.id}`}>
        <ComboboxInput aria-label="Food" />
        <ComboboxContent>
          <ComboboxEmpty>No items found.</ComboboxEmpty>
          <ComboboxList>
            {shown.map((food) => (
              <ComboboxItem key={food.id} value={food}>
                {food.label}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

export function Reordered() {
  let text = $state("");
  const shown = $derived(text ? fruits.toReversed() : fruits);
  return (
    <div>
      <Combobox autoHighlight filter={null} inputValue={text} onInputValueChange={(next) => (text = next)} onItemHighlighted={(item) => record("highlighted", item)}>
        <ComboboxInput aria-label="Food" />
        <ComboboxContent>
          <ComboboxList>
            {shown.map((fruit) => (
              <ComboboxItem key={fruit} value={fruit}>
                {fruit}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
