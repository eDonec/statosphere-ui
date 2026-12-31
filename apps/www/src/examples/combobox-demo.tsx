import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@statosphere/ui/combobox";

const fruits = [
  "Apple",
  "Banana",
  "Blueberry",
  "Grapes",
  "Pineapple",
] as const;

export default function ComboboxDemo() {
  return (
    <Combobox items={fruits}>
      <ComboboxInput placeholder="Select a fruit" />
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList children={(item) => (
            <ComboboxItem value={item}>
              {item}
            </ComboboxItem>
          )} />
      </ComboboxContent>
    </Combobox>
  );
}
