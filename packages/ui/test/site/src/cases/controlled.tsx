import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxValue } from "@statosphere/ui/combobox";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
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
      <Combobox multiple items={fruits} value={value} onValueChange={(next) => { record("value", next); value = next; }}>
        <ComboboxChips>
          <ComboboxValue children={(values: string[]) => <>{values.map((one) => <ComboboxChip>{one}</ComboboxChip>)}<ComboboxChipsInput aria-label="Fruits" /></>} />
        </ComboboxChips>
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

export const SelectHeld = () => {
  let open = $state(true);
  return (
    <div>
      <Select open={open} onOpenChange={(next) => record("open", next)}><Fonts /></Select>
      <button type="button" onClick={() => (open = false)}>Close</button>
    </div>
  );
};

export const SelectComplete = () => <Select onOpenChangeComplete={(open) => record("done", open)}><Fonts /></Select>;
export const ComboboxComplete = () => <Combobox onOpenChangeComplete={(open) => record("done", open)}><Fruits /></Combobox>;

export const SelectInPopover = () => {
  let open = $state(false);
  return (
    <div>
      <Popover defaultOpen>
        <PopoverTrigger>Open popover</PopoverTrigger>
        <PopoverContent data-testid="popover">
          <button type="button" onClick={() => (open = true)}>Open select</button>
          <Select open={open} onOpenChange={(next) => (open = next)}><Fonts /></Select>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export const ComboboxBoth = () => {
  let value = $state<string | null>("Apple");
  return <div><Combobox value={value} inputValue="x"><Fruits /></Combobox><button type="button" onClick={() => (value = "Banana")}>Banana</button></div>;
};

const countries = [{ code: "US", label: "United States" }, { code: "CA", label: "Canada" }];

export const ComboboxForms = () => (
  <div>
    <form id="one" onSubmit={(event) => { event.preventDefault(); record("submit", [...new FormData(event.currentTarget)]); }}><button type="submit">Send</button></form>
    <Combobox name="country" form="one" items={countries} itemToStringValue={(one) => one.code} defaultValue={countries[0]}>
      <ComboboxInput aria-label="Country" />
      <ComboboxContent><ComboboxList>{countries.map((one) => <ComboboxItem value={one}>{one.label}</ComboboxItem>)}</ComboboxList></ComboboxContent>
    </Combobox>
  </div>
);

export const ComboboxFormsSeveral = () => (
  <div>
    <form id="one" onSubmit={(event) => { event.preventDefault(); record("submit", [...new FormData(event.currentTarget)]); }}><button type="submit">Send</button></form>
    <Combobox multiple name="country" form="one" items={countries} itemToStringValue={(one) => one.code} defaultValue={countries}>
      <ComboboxInput aria-label="Country" />
      <ComboboxContent><ComboboxList>{countries.map((one) => <ComboboxItem value={one}>{one.label}</ComboboxItem>)}</ComboboxList></ComboboxContent>
    </Combobox>
  </div>
);

export const ComboboxUnknown = () => {
  const japan = { country: "Japan", code: "JP" };
  return (
    <Combobox items={[{ country: "Canada", code: "CA" }]} value={japan} itemToStringLabel={(one) => one.country} itemToStringValue={(one) => one.code}>
      <ComboboxInput aria-label="Country" />
      <ComboboxContent><ComboboxList><ComboboxItem value={{ country: "Canada", code: "CA" }}>Canada</ComboboxItem></ComboboxList></ComboboxContent>
    </Combobox>
  );
};

const japan = { country: "Japan", code: "JP" };
const canada = { country: "Canada", code: "CA" };
type Country = typeof japan;

export const ComboboxUnknownAgain = () => {
  let held = $state<Country | null>(japan);
  return (
    <div>
      <Combobox items={[canada]} value={held} itemToStringLabel={(one) => one.country} itemToStringValue={(one) => one.code}>
        <ComboboxInput aria-label="Country" />
        <ComboboxContent><ComboboxList><ComboboxItem value={canada}>Canada</ComboboxItem></ComboboxList></ComboboxContent>
      </Combobox>
      <button type="button" onClick={() => (held = held?.code === "JP" ? canada : japan)}>Other</button>
    </div>
  );
};

export const SelectUnknownAgain = () => {
  let held = $state<Country | null>(japan);
  return (
    <div>
      <Select value={held} itemToStringLabel={(one) => one.country} itemToStringValue={(one) => one.code}>
        <SelectTrigger aria-label="Country"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value={canada}>Canada</SelectItem></SelectContent>
      </Select>
      <button type="button" onClick={() => (held = held?.code === "JP" ? canada : japan)}>Other</button>
    </div>
  );
};

export const ComboboxLimit = () => {
  let limit = $state(2);
  return (
    <div>
      <Combobox items={["apple", "banana", "cherry", "date"]} limit={limit} defaultOpen>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent><ComboboxList>{["apple", "banana", "cherry", "date"].map((fruit) => <ComboboxItem value={fruit}>{fruit}</ComboboxItem>)}</ComboboxList></ComboboxContent>
      </Combobox>
      <button type="button" onClick={() => (limit = 3)}>Three</button>
    </div>
  );
};

export const SelectTyped = () => {
  let value = $state<string | null>("dog");
  return (
    <div>
      <Select value={value} onValueChange={(next) => (value = next)}>
        <SelectTrigger aria-label="Animal">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="car">car</SelectItem>
          <SelectItem value="cat">cat</SelectItem>
          <SelectItem value="dog">dog</SelectItem>
        </SelectContent>
      </Select>
      <button type="button" onClick={() => (value = "car")}>Set car</button>
    </div>
  );
};

export const ComboboxManyTyped = () => (
  <Combobox multiple onValueChange={(next) => record("value", next)}>
    <ComboboxChips>
      <ComboboxChipsInput aria-label="Fruit" />
    </ComboboxChips>
    <ComboboxContent>
      <ComboboxList>
        <ComboboxItem value="Apple">Apple</ComboboxItem>
        <ComboboxItem value="Banana">Banana</ComboboxItem>
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
);

export const ComboboxManyNone = () => {
  let clicks = $state(0);
  return (
    <div>
      <Combobox multiple value={[]}>
        <ComboboxChips>
          <ComboboxChipsInput aria-label="Fruit" />
        </ComboboxChips>
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="Apple">Apple</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <button type="button" onClick={() => (clicks += 1)}>Clicks {clicks}</button>
    </div>
  );
};

type Stranger = { value?: string; label?: string; code?: string } | number | null;

const strangers: Stranger[] = [{ value: "jp", label: "Japan" }, { value: "no" }, { code: "PE" }, { code: "CL" }, 7, null];

const read = (event: SubmitEvent) => {
  event.preventDefault();
  record("submit", new FormData(event.currentTarget as HTMLFormElement).getAll("country"));
};

export const SelectStrangers = () => {
  let at = $state(0);
  return (
    <form onSubmit={read}>
      <Select name="country" value={strangers[at] ?? null}>
        <SelectTrigger aria-label="Country"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="ca">Canada</SelectItem></SelectContent>
      </Select>
      <button type="button" onClick={() => (at = (at + 1) % strangers.length)}>Other</button>
      <button type="submit">Send</button>
    </form>
  );
};

export const ComboboxStrangers = () => {
  let at = $state(0);
  return (
    <form onSubmit={read}>
      <Combobox name="country" value={strangers[at] ?? null}>
        <ComboboxInput aria-label="Country" />
        <ComboboxContent><ComboboxList><ComboboxItem value="ca">Canada</ComboboxItem></ComboboxList></ComboboxContent>
      </Combobox>
      <button type="button" onClick={() => (at = (at + 1) % strangers.length)}>Other</button>
      <button type="submit">Send</button>
    </form>
  );
};

export const SelectSeveralStrangers = () => {
  let held = $state<{ code: string }[]>([]);
  return (
    <form onSubmit={read}>
      <Select name="country" multiple value={held}>
        <SelectTrigger aria-label="Country"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="ca">Canada</SelectItem></SelectContent>
      </Select>
      <button type="button" onClick={() => (held = [{ code: "PE" }, { code: "CL" }])}>Other</button>
      <button type="submit">Send</button>
    </form>
  );
};

const peru = { code: "PE", country: "Peru" };

export const SelectNamedStranger = () => {
  let held = $state<Country | null>(null);
  return (
    <form onSubmit={read}>
      <Select name="country" value={held} itemToStringLabel={(one) => one.country} itemToStringValue={(one) => one.code}>
        <SelectTrigger aria-label="Country"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value={canada}>Canada</SelectItem></SelectContent>
      </Select>
      <button type="button" onClick={() => (held = peru)}>Other</button>
      <button type="submit">Send</button>
    </form>
  );
};

export const ComboboxNamedStranger = () => {
  let held = $state<Country | null>(null);
  return (
    <form onSubmit={read}>
      <Combobox name="country" items={[canada]} value={held} itemToStringLabel={(one) => one.country} itemToStringValue={(one) => one.code}>
        <ComboboxInput aria-label="Country" />
        <ComboboxContent><ComboboxList><ComboboxItem value={canada}>Canada</ComboboxItem></ComboboxList></ComboboxContent>
      </Combobox>
      <button type="button" onClick={() => (held = peru)}>Other</button>
      <button type="submit">Send</button>
    </form>
  );
};
