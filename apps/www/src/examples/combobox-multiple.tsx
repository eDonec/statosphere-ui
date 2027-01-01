
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@statosphere/ui/combobox";

const frameworks = [
  "Northstar",
  "Sailcloth",
  "Nutshell",
  "Riverbed",
  "Almanac",
] as const;

export default function ComboboxMultiple() {
  return (
    <Combobox
      multiple
      autoHighlight
      items={frameworks}
      defaultValue={[frameworks[0]]}
    >
      <ComboboxChips class="w-full max-w-xs">
        <ComboboxValue children={(values) => (
            <>
              {values.map((value: string) => (
                <ComboboxChip key={value}>{value}</ComboboxChip>
              ))}
              <ComboboxChipsInput />
            </>
          )} />
      </ComboboxChips>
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
