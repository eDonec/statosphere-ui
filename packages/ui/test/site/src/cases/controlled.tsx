import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxChips, ComboboxChipsInput } from "@statosphere/ui/combobox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { record } from "../record";

const fonts = { sans: "Sans-serif", serif: "Serif", mono: "Monospace" };

const Fonts = () => (
  <>
    <SelectTrigger aria-label="Font"><SelectValue placeholder="Choose" /></SelectTrigger>
    <SelectContent>
      <SelectItem value="sans">Sans-serif</SelectItem>
      <SelectItem value="serif">Serif</SelectItem>
      <SelectItem value="mono">Monospace</SelectItem>
    </SelectContent>
  </>
);

export const SelectValues = () => {
  let value = $state<string | null>("serif");
  return (
    <div>
      <Select items={fonts} value={value} onValueChange={(next) => { record("value", next); value = next; }}><Fonts /></Select>
      <output>{value ?? "null"}</output>
      <button type="button" onClick={() => (value = "mono")}>Mono</button>
      <button type="button" onClick={() => (value = null)}>None</button>
    </div>
  );
};

export const SelectFixed = () => {
  let value = $state("sans");
  return (
    <div>
      <Select items={fonts} value={value} onValueChange={(next) => record("value", next)}><Fonts /></Select>
      <button type="button" onClick={() => (value = "serif")}>Serif</button>
    </div>
  );
};

export const SelectOpen = () => {
  let open = $state(false);
  return (
    <div>
      <Select open={open} onOpenChange={(next) => { record("open", next); open = next; }}><Fonts /></Select>
      <output>{open ? "open" : "closed"}</output>
      <button type="button" onClick={() => (open = !open)}>Toggle</button>
    </div>
  );
};

export const SelectReports = () => <Select onOpenChange={(next) => record("open", next)} onValueChange={(next) => record("value", next)}><Fonts /></Select>;

export const SelectRefuses = () => <Select onOpenChange={(next, event) => { record("open", next); event.preventDefault(); }}><Fonts /></Select>;

export const SelectDisabled = () => {
  let disabled = $state(true);
  return (
    <div>
      <Select disabled={disabled}><Fonts /></Select>
      <button type="button" onClick={() => (disabled = !disabled)}>Toggle</button>
    </div>
  );
};

export const SelectSeveral = () => {
  let value = $state<string[]>(["sans"]);
  return (
    <div>
      <Select multiple items={fonts} value={value} onValueChange={(next) => { record("value", next); value = next; }}><Fonts /></Select>
      <output>{value.join(" ")}</output>
      <button type="button" onClick={() => (value = ["serif", "mono"])}>Two</button>
    </div>
  );
};

const fruits = ["Apple", "Banana", "Cherry"];
const Fruits = () => (
  <>
    <ComboboxInput aria-label="Fruit" placeholder="Choose" showClear />
    <ComboboxContent>
      <ComboboxEmpty>None</ComboboxEmpty>
      <ComboboxList>{fruits.map((fruit) => <ComboboxItem value={fruit}>{fruit}</ComboboxItem>)}</ComboboxList>
    </ComboboxContent>
  </>
);

export const ComboboxValues = () => {
  let value = $state<string | null>("Apple");
  return (
    <div>
      <Combobox value={value} onValueChange={(next) => { record("value", next); value = next; }}><Fruits /></Combobox>
      <output>{value ?? "null"}</output>
      <button type="button" onClick={() => (value = "Cherry")}>Cherry</button>
      <button type="button" onClick={() => (value = null)}>None</button>
    </div>
  );
};

export const ComboboxText = () => {
  let text = $state("");
  return (
    <div>
      <Combobox inputValue={text} onInputValueChange={(next) => { record("input", next); text = next; }}><Fruits /></Combobox>
      <output>{text}</output>
      <button type="button" onClick={() => (text = "Ban")}>Ban</button>
    </div>
  );
};

export const ComboboxOpen = () => {
  let open = $state(false);
  return (
    <div>
      <Combobox open={open} onOpenChange={(next) => { record("open", next); open = next; }}><Fruits /></Combobox>
      <output>{open ? "open" : "closed"}</output>
      <button type="button" onClick={() => (open = !open)}>Toggle</button>
    </div>
  );
};

export const ComboboxSeveral = () => {
  let value = $state<string[]>(["Apple"]);
  return (
    <div>
      <Combobox multiple value={value} onValueChange={(next) => { record("value", next); value = next; }}>
        <ComboboxChips><ComboboxChipsInput aria-label="Fruits" /></ComboboxChips>
        <ComboboxContent><ComboboxList>{fruits.map((fruit) => <ComboboxItem value={fruit}>{fruit}</ComboboxItem>)}</ComboboxList></ComboboxContent>
      </Combobox>
      <output>{value.join(" ")}</output>
      <button type="button" onClick={() => (value = [])}>None</button>
    </div>
  );
};

export const ComboboxReports = () => (
  <Combobox onOpenChange={(next) => record("open", next)} onValueChange={(next) => record("value", next)} onInputValueChange={(next) => record("input", next)} onItemHighlighted={(next) => record("highlight", next)}><Fruits /></Combobox>
);

export const SelectBegins = () => {
  let open = $state(true);
  let value = $state("mono");
  return (
    <div>
      <Select open={open} defaultOpen={false} value={value} onOpenChange={(next) => (open = next)} onValueChange={(next) => (value = next ?? "")}><Fonts /></Select>
      <output>{open ? "open" : "closed"}</output>
    </div>
  );
};

export const ComboboxStays = () => {
  let open = $state(true);
  return (
    <div>
      <Combobox open={open} onOpenChange={(next) => record("open", next)} onValueChange={(next) => record("value", next)}><Fruits /></Combobox>
      <button type="button" onClick={() => (open = false)}>Close</button>
    </div>
  );
};

export const ComboboxShut = () => {
  let open = $state(false);
  return (
    <div>
      <Combobox defaultOpen open={open}><Fruits /></Combobox>
      <button type="button" onClick={() => (open = true)}>Open it</button>
    </div>
  );
};
