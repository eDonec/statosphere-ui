import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger, ComboboxValue } from "@statosphere/ui/combobox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { record } from "../record";

export const ComboboxOpens = () => {
  let open = $state(false);
  return (
    <Combobox items={["Paris", "Rome"]} defaultValue="Rome" open={open} onOpenChange={(to) => (open = to)}>
      <ComboboxTrigger aria-label="City" class="w-60" onClick={() => record("click")}><ComboboxValue /></ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput aria-label="Search" />
        <ComboboxList>{(item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
};

export const ComboboxChanges = () => {
  let held = $state<string | null>("Rome");
  return (
    <Combobox items={["Paris", "Rome"]} open={false} value={held} onValueChange={(to) => (held = to)}>
      <ComboboxTrigger aria-label="City" class="w-60" onPointerDown={() => (held = held === "Rome" ? "Paris" : "Rome")} onClick={() => record("click")}><ComboboxValue /></ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput aria-label="Search" />
        <ComboboxList>{(item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
};

export const SelectChanges = () => {
  let held = $state<string | null>("Rome");
  return (
    <Select open={false} value={held} onValueChange={(to) => (held = to)}>
      <SelectTrigger aria-label="City" class="w-60" onPointerDown={() => (held = held === "Rome" ? "Paris" : "Rome")} onClick={() => record("click")}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="Paris">Paris</SelectItem>
        <SelectItem value="Rome">Rome</SelectItem>
      </SelectContent>
    </Select>
  );
};
