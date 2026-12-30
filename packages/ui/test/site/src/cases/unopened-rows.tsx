import { Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger, ComboboxValue } from "@statosphere/ui/combobox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { record } from "../record";

interface City {
  value: string;
  label: string;
}

const cities: City[] = [
  { value: "p", label: "Paris" },
  { value: "r", label: "Rome" },
  { value: "o", label: "Oslo" },
];

export const SelectForm = () => {
  let rows = $state<{ id: number }[]>([]);
  return (
    <form>
      <button type="button" onClick={() => (rows = [...rows, { id: rows.length }])}>Add</button>
      <button type="button" onClick={() => (rows = rows.slice(1))}>Remove first</button>
      <button type="button" onClick={() => (rows = rows.toReversed())}>Turn round</button>
      <button type="reset">Reset</button>
      {rows.map((row) => (
        <section key={row.id}>
          <Select items={cities} name={`city-${row.id}`} defaultValue="r">
            <SelectTrigger aria-label="City"><SelectValue placeholder="Pick a city" /></SelectTrigger>
            <SelectContent>{cities.map((city) => <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>)}</SelectContent>
          </Select>
          <Select items={cities} name={`need-${row.id}`} required>
            <SelectTrigger aria-label="Needed"><SelectValue placeholder="Pick one" /></SelectTrigger>
            <SelectContent>{cities.map((city) => <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>)}</SelectContent>
          </Select>
        </section>
      ))}
    </form>
  );
};

export const SelectHeld = () => {
  let rows = $state<{ id: number; held: string | null; open: boolean }[]>([]);
  let list = $state(cities);
  const hold = (held: string | null) => (rows = rows.map((row) => ({ ...row, held })));
  return (
    <div>
      <button type="button" onClick={() => (rows = [...rows, { id: rows.length, held: "r", open: false }])}>Add</button>
      <button type="button" onClick={() => hold("o")}>Set Oslo</button>
      <button type="button" onClick={() => hold(null)}>Set none</button>
      <button type="button" onClick={() => (rows = rows.map((row) => ({ ...row, open: true })))}>Open</button>
      <button type="button" onClick={() => (list = list.filter((city) => city.value !== "r"))}>Drop Rome</button>
      <button type="button" onClick={() => (list = list.filter((city) => city.value !== "p"))}>Drop Paris</button>
      <button type="button" onClick={() => (list = [...list, { value: "b", label: "Bonn" }])}>More</button>
      <button type="button" onClick={() => { list = [{ value: "b", label: "Bonn" }]; hold("b"); }}>Replace</button>
      {rows.map((row) => (
        <section key={row.id}>
          <Select items={cities} value={row.held} open={row.open} onOpenChange={(open) => (rows = rows.map((other) => ({ ...other, open })))} onValueChange={(held) => { record("value", held); hold(held); }}>
            <SelectTrigger aria-label="City"><SelectValue placeholder="Pick a city" /></SelectTrigger>
            <SelectContent>{list.map((city) => <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>)}</SelectContent>
          </Select>
        </section>
      ))}
    </div>
  );
};

export const HeldFixed = () => {
  let held = $state<string | null>("r");
  let list = $state(cities);
  return (
    <section>
      <button type="button" onClick={() => { list = [{ value: "b", label: "Bonn" }]; held = "b"; }}>Replace</button>
      <Select items={cities} value={held} onValueChange={(to) => (held = to)}>
        <SelectTrigger aria-label="City"><SelectValue placeholder="Pick a city" /></SelectTrigger>
        <SelectContent>{list.map((city) => <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>)}</SelectContent>
      </Select>
    </section>
  );
};

export const SelectBare = () => {
  let rows = $state<{ id: number; list: City[] }[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (rows = [...rows, { id: rows.length, list: cities }])}>Add</button>
      {rows.map((row) => (
        <section key={row.id}>
          <Select defaultValue="Rome">
            <SelectTrigger aria-label="City"><SelectValue placeholder="Pick a city" /></SelectTrigger>
            <SelectContent>{["Paris", "Rome", "Oslo"].map((city) => <SelectItem key={city} value={city}>{city}</SelectItem>)}</SelectContent>
          </Select>
          <Select defaultValue={["p"]} multiple items={cities}>
            <SelectTrigger aria-label="Cities"><SelectValue placeholder="Pick cities" /></SelectTrigger>
            <SelectContent>{row.list.map((city) => <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>)}</SelectContent>
          </Select>
        </section>
      ))}
    </div>
  );
};

export const ComboboxForm = () => {
  let rows = $state<{ id: number }[]>([]);
  return (
    <form>
      <button type="button" onClick={() => (rows = [...rows, { id: rows.length }])}>Add</button>
      <button type="reset">Reset</button>
      {rows.map((row) => (
        <section key={row.id}>
          <Combobox items={cities} name={`city-${row.id}`} defaultValue={cities[1]!}>
            <ComboboxInput aria-label="City" showClear />
            <ComboboxContent><ComboboxList>{cities.map((city) => <ComboboxItem key={city.value} value={city}>{city.label}</ComboboxItem>)}</ComboboxList></ComboboxContent>
          </Combobox>
          <Combobox items={cities} required name={`need-${row.id}`}>
            <ComboboxTrigger aria-label="Needed"><ComboboxValue placeholder="Pick one" /></ComboboxTrigger>
            <ComboboxContent>
              <ComboboxInput showTrigger={false} aria-label="Search" />
              <ComboboxList>{cities.map((city) => <ComboboxItem key={city.value} value={city}>{city.label}</ComboboxItem>)}</ComboboxList>
            </ComboboxContent>
          </Combobox>
        </section>
      ))}
    </form>
  );
};

export const ComboboxHeld = () => {
  let rows = $state<{ id: number; held: string | null; many: string }[]>([]);
  let list = $state(["Paris", "Rome", "Oslo"]);
  return (
    <div>
      <button type="button" onClick={() => (rows = [...rows, { id: rows.length, held: "Rome", many: "" }])}>Add</button>
      <button type="button" onClick={() => (rows = rows.map((row) => ({ ...row, held: "Oslo" })))}>Set</button>
      <button type="button" onClick={() => (list = [...list, "Bonn"])}>More</button>
      {rows.map((row) => (
        <section key={row.id}>
          <Combobox value={row.held} onInputValueChange={(text) => record("input", text)} onValueChange={(held) => { record("value", held); rows = rows.map((other) => ({ ...other, held })); }}>
            <ComboboxInput aria-label="City" showClear />
            <ComboboxContent><ComboboxList>{list.map((city) => <ComboboxItem key={city} value={city}>{city}</ComboboxItem>)}</ComboboxList></ComboboxContent>
          </Combobox>
          <Combobox multiple items={["Paris", "Rome", "Oslo"]} defaultValue={["Rome", "Oslo"]} onValueChange={(many) => (rows = rows.map((other) => ({ ...other, many: many.join(" ") })))}>
            <ComboboxChips>
              <ComboboxValue>{(many: string[]) => <>{many.map((city) => <ComboboxChip key={city}>{city}</ComboboxChip>)}<ComboboxChipsInput aria-label="Cities" /></>}</ComboboxValue>
            </ComboboxChips>
            <ComboboxContent><ComboboxList>{list.map((city) => <ComboboxItem key={city} value={city}>{city}</ComboboxItem>)}</ComboboxList></ComboboxContent>
          </Combobox>
          <output>{row.many}</output>
        </section>
      ))}
    </div>
  );
};

export const Fixed = () => (
  <div>
    <section>
      <Select items={cities} defaultValue="r">
        <SelectTrigger aria-label="City"><SelectValue placeholder="Pick a city" /></SelectTrigger>
        <SelectContent>{cities.map((city) => <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>)}</SelectContent>
      </Select>
      <Combobox items={cities} defaultValue={cities[1]!}>
        <ComboboxInput aria-label="Town" />
        <ComboboxContent><ComboboxList>{cities.map((city) => <ComboboxItem key={city.value} value={city}>{city.label}</ComboboxItem>)}</ComboboxList></ComboboxContent>
      </Combobox>
    </section>
  </div>
);

export const Added = () => {
  let rows = $state<{ id: number }[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (rows = [...rows, { id: rows.length }])}>Add</button>
      {rows.map((row) => (
        <section key={row.id}>
          <Select items={cities} defaultValue="r">
            <SelectTrigger aria-label="City"><SelectValue placeholder="Pick a city" /></SelectTrigger>
            <SelectContent>{cities.map((city) => <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>)}</SelectContent>
          </Select>
          <Combobox items={cities} defaultValue={cities[1]!}>
            <ComboboxInput aria-label="Town" />
            <ComboboxContent><ComboboxList>{cities.map((city) => <ComboboxItem key={city.value} value={city}>{city.label}</ComboboxItem>)}</ComboboxList></ComboboxContent>
          </Combobox>
        </section>
      ))}
    </div>
  );
};

export const Written = () => {
  let rows = $state<{ id: number }[]>([{ id: 0 }, { id: 1 }]);
  return (
    <div>
      <button type="button" onClick={() => (rows = [...rows, { id: rows.length }])}>Add</button>
      {rows.map((row) => (
        <section key={row.id}>
          <Select items={cities} defaultValue="r">
            <SelectTrigger aria-label="City"><SelectValue placeholder="Pick a city" /></SelectTrigger>
            <SelectContent>{cities.map((city) => <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>)}</SelectContent>
          </Select>
          <Combobox items={cities} defaultValue={cities[1]!}>
            <ComboboxInput aria-label="Town" />
            <ComboboxContent><ComboboxList>{cities.map((city) => <ComboboxItem key={city.value} value={city}>{city.label}</ComboboxItem>)}</ComboboxList></ComboboxContent>
          </Combobox>
        </section>
      ))}
    </div>
  );
};

export const Empty = () => {
  let rows = $state<{ id: number }[]>([]);
  let list = $state<string[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (rows = [...rows, { id: rows.length }])}>Add</button>
      <button type="button" onClick={() => (list = [...list, "Paris"])}>More</button>
      {rows.map((row) => (
        <section key={row.id}>
          <Combobox>
            <ComboboxInput aria-label="City" />
            <ComboboxContent>
              <ComboboxEmpty>No city</ComboboxEmpty>
              <ComboboxList>{list.map((city) => <ComboboxItem key={city} value={city}>{city}</ComboboxItem>)}</ComboboxList>
            </ComboboxContent>
          </Combobox>
        </section>
      ))}
    </div>
  );
};

export const Named = () => {
  let rows = $state<{ id: number }[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (rows = [...rows, { id: rows.length }])}>Add</button>
      {rows.map((row) => (
        <section key={row.id}>
          <Select defaultValue="r">
            <SelectTrigger aria-label="City"><SelectValue placeholder="Pick a city" /></SelectTrigger>
            <SelectContent>{cities.map((city) => <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>)}</SelectContent>
          </Select>
        </section>
      ))}
    </div>
  );
};

const towns = ["Paris", "Rome", "Oslo", "Bonn", "Bern"];
const Field = ({ align, alignOffset }: { align?: "start" | "center" | "end"; alignOffset?: number }) => (
  <div style={{ height: "1400px", "padding-top": "420px" }}>
    <div id="field" style={{ "margin-left": "-13px" }}>
      <Combobox items={towns}>
        <ComboboxInput aria-label="City" />
        <ComboboxContent align={align} alignOffset={alignOffset}><ComboboxList>{(city) => <ComboboxItem key={city} value={city}>{city}</ComboboxItem>}</ComboboxList></ComboboxContent>
      </Combobox>
    </div>
  </div>
);
export const PlacedStart = () => <Field />;
export const PlacedCenter = () => <Field align="center" />;
export const PlacedEnd = () => <Field align="end" alignOffset={-12} />;
