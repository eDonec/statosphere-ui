import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { baseColors } from "@statosphere/ui/themes/legacy";
import palette from "../behaviours/palette.client";

const items = baseColors
  .filter(({ name }) => !["slate", "stone", "gray", "zinc"].includes(name))
  .toSorted((a, b) => a.name.localeCompare(b.name))
  .map(({ name, label }) => ({ value: name, label }));

export const ThemeSelect = () => (
  <div use={palette}>
    <Select items={items} defaultValue="neutral">
      <SelectTrigger aria-label="Theme" class="w-36">
        <SelectValue placeholder="Select a theme" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Theme</SelectLabel>
          {items.map(({ value, label }) => (
            <SelectItem value={value} class="aria-selected:opacity-50">
              {label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  </div>
);
