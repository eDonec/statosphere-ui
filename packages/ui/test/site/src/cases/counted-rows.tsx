import { Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, ComboboxValue } from "@statosphere/ui/combobox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { record } from "../record";

const few = Array.from({ length: 20 }, (_, at) => `Item ${at}`);
const many = Array.from({ length: 200 }, (_, at) => `Item ${at}`);
const told = (item: string): string => {
  record("read");
  return item;
};

const SelectRows = ({ items }: { items: readonly string[] }) => {
  let rows = $state<{ id: number; held: string }[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (rows = [...rows, { id: rows.length, held: "Item 3" }])}>Add</button>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Select value={row.held} itemToStringLabel={(item) => told(item)}>
              <SelectTrigger aria-label="Pick"><SelectValue /></SelectTrigger>
              <SelectContent>{items.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
            </Select>
          </li>
        ))}
      </ul>
    </div>
  );
};

const ComboboxRows = ({ items }: { items: readonly string[] }) => {
  let rows = $state<{ id: number; held: string }[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (rows = [...rows, { id: rows.length, held: "Item 3" }])}>Add</button>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Combobox items={items} value={row.held} itemToStringLabel={(item) => told(item)}>
              <ComboboxInput aria-label="Pick" />
              <ComboboxContent>
                <ComboboxList>{(item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList>
              </ComboboxContent>
            </Combobox>
          </li>
        ))}
      </ul>
    </div>
  );
};

const ChipsRows = ({ items }: { items: readonly string[] }) => {
  let rows = $state<{ id: number }[]>([]);
  return (
    <div>
      <button type="button" onClick={() => (rows = [...rows, { id: rows.length }])}>Add</button>
      <ul>
        {rows.map((row) => (
          <li key={row.id}>
            <Combobox multiple items={items} defaultValue={["Item 3", "Item 5"]} itemToStringLabel={(item) => told(item)}>
              <ComboboxChips>
                <ComboboxValue>
                  {(values) => (
                    <>
                      {values.map((one: string) => <ComboboxChip key={one}>{one}</ComboboxChip>)}
                      <ComboboxChipsInput aria-label="Pick" />
                    </>
                  )}
                </ComboboxValue>
              </ComboboxChips>
              <ComboboxContent>
                <ComboboxList>{(item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList>
              </ComboboxContent>
            </Combobox>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const SelectFew = () => <SelectRows items={few} />;
export const SelectMany = () => <SelectRows items={many} />;
export const ComboboxFew = () => <ComboboxRows items={few} />;
export const ComboboxMany = () => <ComboboxRows items={many} />;
export const ChipsFew = () => <ChipsRows items={few} />;
export const ChipsMany = () => <ChipsRows items={many} />;
