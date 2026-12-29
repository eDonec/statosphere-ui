import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
} from "@statosphere/ui/combobox";

const groups = [{ value: "Fruits", items: ["Apple", "Banana"] }];

export default function Page() {
  return (
    <main>
      <Combobox items={groups}>
        <ComboboxInput showClear />
        <ComboboxContent>
          <ComboboxEmpty>Nothing found.</ComboboxEmpty>
          <ComboboxList
            children={(group: (typeof groups)[number]) => (
              <ComboboxGroup items={group.items}>
                <ComboboxLabel>{group.value}</ComboboxLabel>
                <ComboboxCollection children={(item: string) => <ComboboxItem value={item}>{item}</ComboboxItem>} />
                <ComboboxSeparator />
              </ComboboxGroup>
            )}
          />
        </ComboboxContent>
      </Combobox>
      <Combobox items={["Apple", "Banana"]} multiple>
        <ComboboxChips>
          <ComboboxValue
            children={(values: string[]) => (
              <>
                {values.map((value) => (
                  <ComboboxChip>{value}</ComboboxChip>
                ))}
                <ComboboxChipsInput />
              </>
            )}
          />
        </ComboboxChips>
        <ComboboxTrigger>Open</ComboboxTrigger>
        <ComboboxContent>
          <ComboboxList children={(item: string) => <ComboboxItem value={item}>{item}</ComboboxItem>} />
        </ComboboxContent>
      </Combobox>
    </main>
  );
}
