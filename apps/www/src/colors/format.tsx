import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { type Color, colorFormats } from "@statosphere/ui/themes/colors";

const label = (name: string) => (name === "className" ? "class" : name);

export const FormatSelect = ({ color }: { color: Color }) => (
  <Select items={colorFormats.map((name) => ({ value: name, label: label(name) }))} defaultValue="hsl">
    <SelectTrigger size="sm" aria-label="Format" class="ms-auto h-8 gap-2 rounded-md border-secondary bg-secondary px-3 text-secondary-foreground shadow-none [&_svg]:opacity-50">
      <span class="font-medium">Format: </span>
      <SelectValue class="font-mono text-muted-foreground" />
    </SelectTrigger>
    <SelectContent align="end" alignItemWithTrigger={false} class="w-auto rounded-xl">
      {colorFormats.map((name) => (
        <SelectItem value={name} label={label(name)} class="gap-2 rounded-lg [&>span]:flex [&>span]:items-center [&>span]:gap-2">
          <span class="font-medium">{label(name)}</span>
          <span class="font-mono text-xs text-muted-foreground">{color[name]}</span>
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);
