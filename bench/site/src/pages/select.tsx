import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@statosphere/ui/select";

const items = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
];

export default function Page() {
  return (
    <main>
      <Select items={items} name="fruit">
        <SelectTrigger>
          <SelectValue placeholder="Select a fruit" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Fruits</SelectLabel>
            {items.map((item) => (
              <SelectItem value={item.value}>{item.label}</SelectItem>
            ))}
            <SelectSeparator />
          </SelectGroup>
        </SelectContent>
      </Select>
    </main>
  );
}
