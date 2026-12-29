import type { Children } from "statosphere";
import { Button } from "@statosphere/ui/button";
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
  type ComboboxInputProps,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  type ComboboxProps,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
} from "@statosphere/ui/combobox";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Field, FieldLabel } from "@statosphere/ui/field";
import { record } from "../record";

const fruits = ["Apple", "Apricot", "Banana", "Cherry"];

function Watch({ children, refuse = "" }: { children: Children; refuse?: string }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        record("submit", [...new FormData(event.currentTarget)]);
      }}
      onChange={(event) => {
        if (!(event instanceof CustomEvent)) return;
        record("change", event.detail as string);
        if (refuse === "change") event.preventDefault();
      }}
    >
      <button type="button">Before</button>
      {children}
      <button type="submit">Send</button>
      <button type="reset">Reset</button>
    </form>
  );
}

const list = (off: string[] = []) => (
  <ComboboxList children={(item: string) => <ComboboxItem value={item} disabled={off.includes(item)}>{item}</ComboboxItem>} />
);

function Fruit({ input, off, ...root }: Partial<ComboboxProps<string>> & { input?: ComboboxInputProps; off?: string[] }) {
  return (
    <Combobox items={fruits} name="fruit" {...root}>
      <ComboboxInput aria-label="Fruit" placeholder="Pick a fruit" {...input} />
      <ComboboxContent>
        <ComboboxEmpty>Nothing found.</ComboboxEmpty>
        {list(off)}
      </ComboboxContent>
    </Combobox>
  );
}

export const Basic = () => <Watch><Fruit /></Watch>;
export const Default = () => <Watch><Fruit defaultValue="Banana" /></Watch>;
export const Auto = () => <Watch><Fruit autoHighlight /></Watch>;
export const Always = () => <Watch><Fruit autoHighlight="always" /></Watch>;
export const NoLoop = () => <Watch><Fruit loopFocus={false} /></Watch>;
export const NoHover = () => <Watch><Fruit highlightItemOnHover={false} /></Watch>;
export const Quiet = () => <Watch><Fruit openOnInputClick={false} /></Watch>;
export const Limit = () => <Watch><Fruit limit={2} /></Watch>;
export const NoFilter = () => <Watch><Fruit filter={null} /></Watch>;
export const Clear = () => <Watch><Fruit defaultValue="Banana" input={{ showClear: true }} /></Watch>;
export const Refused = () => <Watch refuse="change"><Fruit /></Watch>;
export const Disabled = () => <Watch><Fruit disabled defaultValue="Banana" input={{ showClear: true }} /></Watch>;
export const ReadOnly = () => <Watch><Fruit readOnly defaultValue="Banana" input={{ showClear: true }} /></Watch>;
export const Required = () => <Watch><Fruit required /></Watch>;
export const DisabledItem = () => <Watch><Fruit off={["Apricot"]} /></Watch>;
export const InputValue = () => <Watch><Fruit defaultValue="Banana" defaultInputValue="Ap" /></Watch>;
export const Open = () => <Watch><Fruit defaultOpen defaultValue="Banana" autoHighlight /></Watch>;

const countries = [{ code: "ca", value: "canada", label: "Canada" }, { code: "us", value: "united-states", label: "United States" }];
export const Objects = () => (
  <Watch>
    <Combobox items={countries} defaultValue={countries[0]} name="country">
      <ComboboxInput aria-label="Country" />
      <ComboboxContent>
        <ComboboxList children={(item: (typeof countries)[number]) => <ComboboxItem value={item}>{item.label} ({item.code})</ComboboxItem>} />
      </ComboboxContent>
    </Combobox>
  </Watch>
);

const zones = [{ value: "America", items: ["New York", "Lima"] }, { value: "Europe", items: ["London", "Paris"] }];
export const Groups = () => (
  <Watch>
    <Combobox items={zones}>
      <ComboboxInput aria-label="Zone" />
      <ComboboxContent>
        <ComboboxEmpty>Nothing found.</ComboboxEmpty>
        <ComboboxList
          children={(group: (typeof zones)[number], index) => (
            <ComboboxGroup items={group.items}>
              <ComboboxLabel>{group.value}</ComboboxLabel>
              <ComboboxCollection children={(item: string) => <ComboboxItem value={item}>{item}</ComboboxItem>} />
              {index < zones.length - 1 && <ComboboxSeparator />}
            </ComboboxGroup>
          )}
        />
      </ComboboxContent>
    </Combobox>
  </Watch>
);

const Search = (root: Partial<ComboboxProps<string>>) => (
  <Combobox items={fruits} name="fruit" {...root}>
    <ComboboxTrigger aria-label="Fruit" render={<Button variant="outline" class="w-64" />}>
      <ComboboxValue placeholder="Choose" />
    </ComboboxTrigger>
    <ComboboxContent>
      <ComboboxInput aria-label="Search" showTrigger={false} />
      <ComboboxEmpty>Nothing found.</ComboboxEmpty>
      {list()}
    </ComboboxContent>
  </Combobox>
);
export const Popup = () => <Watch><Search /></Watch>;
export const PopupDefault = () => <Watch><Search defaultValue="Banana" /></Watch>;
export const PopupMultiple = () => <Watch><Search multiple /></Watch>;

const Chips = (root: Partial<ComboboxProps<string>>) => (
  <Combobox multiple items={fruits} name="fruit" {...root}>
    <ComboboxChips class="w-96">
      <ComboboxValue
        children={(values: string[]) => (
          <>
            {values.map((value) => <ComboboxChip>{value}</ComboboxChip>)}
            <ComboboxChipsInput aria-label="Fruits" />
          </>
        )}
      />
    </ComboboxChips>
    <ComboboxContent>
      <ComboboxEmpty>Nothing found.</ComboboxEmpty>
      {list()}
    </ComboboxContent>
  </Combobox>
);
export const Multiple = () => <Watch><Chips defaultValue={["Banana"]} /></Watch>;
export const MultipleEmpty = () => <Watch><Chips /></Watch>;
export const MultipleAuto = () => <Watch><Chips autoHighlight /></Watch>;
export const MultipleTwo = () => <Watch><Chips defaultValue={["Cherry", "Apple", "Banana"]} /></Watch>;
export const MultipleRtl = () => <div dir="rtl"><Watch><Chips defaultValue={["Cherry", "Apple"]} /></Watch></div>;
export const MultipleDisabled = () => <Watch><Chips disabled defaultValue={["Banana"]} /></Watch>;
export const MultipleReadOnly = () => <Watch><Chips readOnly defaultValue={["Banana"]} /></Watch>;
export const MultipleRequired = () => <Watch><Chips required /></Watch>;

export const Labelled = () => (
  <Watch>
    <Field>
      <FieldLabel for="fruit">Your fruit</FieldLabel>
      <Fruit input={{ id: "fruit", "aria-label": undefined }} />
    </Field>
  </Watch>
);

export const InDialog = () => (
  <Dialog>
    <DialogTrigger>Open dialog</DialogTrigger>
    <DialogContent>
      <DialogTitle>Form</DialogTitle>
      <Fruit />
    </DialogContent>
  </Dialog>
);
