import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@statosphere/ui/combobox";

const frameworks = [
  "Northstar",
  "Sailcloth",
  "Nutshell",
  "Riverbed",
  "Almanac",
] as const;

export default function ComboboxAutoHighlight() {
  return (
    <Combobox items={frameworks} autoHighlight>
      <ComboboxInput placeholder="Select a framework" />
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
