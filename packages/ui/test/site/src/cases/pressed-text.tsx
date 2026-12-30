import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger, ComboboxValue } from "@statosphere/ui/combobox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { toast } from "@statosphere/ui/lib/sonner";
import { Toaster } from "@statosphere/ui/sonner";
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

export const ComboboxDrawn = () => {
  let held = $state<string | null>("Rome");
  return (
    <Combobox items={["Paris", "Rome"]} open={false} value={held} onValueChange={(to) => (held = to)}>
      <ComboboxTrigger aria-label="City" class="w-60" onPointerDown={() => (held = held === "Rome" ? "Paris" : "Rome")} onClick={() => record("click")}><ComboboxValue>{(city) => <b title={`${city}`}>{`${city}`}</b>}</ComboboxValue></ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput aria-label="Search" />
        <ComboboxList>{(item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
};

export const SelectDrawn = () => {
  let held = $state<string | null>("Rome");
  return (
    <Select items={{ Paris: <b title="Paris">Paris</b>, Rome: <b title="Rome">Rome</b> }} open={false} value={held} onValueChange={(to) => (held = to)}>
      <SelectTrigger aria-label="City" class="w-60" onPointerDown={() => (held = held === "Rome" ? "Paris" : "Rome")} onClick={() => record("click")}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="Paris">Paris</SelectItem>
        <SelectItem value="Rome">Rome</SelectItem>
      </SelectContent>
    </Select>
  );
};

function Say() {
  const say = (word: string) =>
    toast(`Title ${word}`, { id: "one", duration: Infinity, description: `Description ${word}`, action: { label: `Action ${word}`, onClick: (event) => event.preventDefault() }, cancel: { label: `Cancel ${word}`, onClick: (event) => event.preventDefault() } });
  $effect(() => {
    const change = () => say("after");
    const click = () => record("click");
    document.addEventListener("pointerdown", change);
    document.addEventListener("click", click);
    say("before");
    return () => {
      document.removeEventListener("pointerdown", change);
      document.removeEventListener("click", click);
    };
  });
  return <span hidden />;
}

export const Toasts = () => (
  <>
    <Say />
    <Toaster />
  </>
);
