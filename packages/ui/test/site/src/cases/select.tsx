import type { Children } from "statosphere";
import { Field, FieldLabel } from "@statosphere/ui/field";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Select, SelectContent, type SelectContentProps, SelectGroup, SelectItem, SelectLabel, type SelectProps, SelectSeparator, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { record } from "../record";

const fruits = [
  { label: "Pick one", value: null },
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Cherry", value: "cherry" },
];
const plain = fruits.slice(1);
const many = Array.from({ length: 60 }, (_, at) => ({ label: `Row ${at + 1}`, value: `row-${at + 1}` }));

function Watch({ children, refuse = "" }: { children: Children; refuse?: string }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        record("submit", [...new FormData(event.currentTarget)]);
      }}
      onChange={(event) => {
        record("change", (event as unknown as CustomEvent<string>).detail);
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

function Fruit({ content, off = [], list = fruits, placeholder, ...root }: Partial<SelectProps<string | null>> & { list?: typeof fruits; content?: SelectContentProps; off?: string[]; placeholder?: string } ) {
  return (
    <Select items={list} name="fruit" {...root}>
      <SelectTrigger aria-label="Fruit">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent {...content}>
        <SelectGroup>
          <SelectLabel>Fruits</SelectLabel>
          {list.map((item) => (
            <SelectItem value={item.value} disabled={off.includes(item.value ?? "")}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

const below = { alignItemWithTrigger: false } as const;

export const Basic = () => <Watch><Fruit /></Watch>;
export const Below = () => <Watch><Fruit content={below} /></Watch>;
export const Default = () => <Watch><Fruit defaultValue="banana" /></Watch>;
export const DefaultBelow = () => <Watch><Fruit defaultValue="banana" content={below} /></Watch>;
export const Placeholder = () => <Watch><Fruit list={plain} placeholder="Choose" /></Watch>;
export const PlaceholderBelow = () => <Watch><Fruit list={plain} placeholder="Choose" content={below} /></Watch>;
export const Refused = () => <Watch refuse="change"><Fruit /></Watch>;
export const DisabledItem = () => <Watch><Fruit content={below} list={plain} off={["banana"]} /></Watch>;
export const ReadOnly = () => <Watch><Fruit readOnly /></Watch>;
export const Required = () => <Watch><Fruit required /></Watch>;
export const NoHover = () => <Watch><Fruit highlightItemOnHover={false} content={below} /></Watch>;
export const NotModal = () => <Watch><Fruit modal={false} content={below} /></Watch>;
export const Unknown = () => <Watch><Fruit defaultValue="durian" /></Watch>;

export const DisabledRoot = () => (
  <Watch>
    <Select items={plain} name="fruit" defaultValue="apple" disabled>
      <SelectTrigger aria-label="Fruit"><SelectValue /></SelectTrigger>
      <SelectContent>{plain.map((item) => <SelectItem value={item.value}>{item.label}</SelectItem>)}</SelectContent>
    </Select>
  </Watch>
);

export const Multiple = () => <Watch><Fruit multiple list={plain} placeholder="Choose" content={below} /></Watch>;
export const MultipleDefault = () => <Watch><Fruit multiple list={plain} defaultValue={["cherry", "apple"]} content={below} /></Watch>;
export const MultipleRequired = () => <Watch><Fruit multiple required list={plain} content={below} /></Watch>;

const Typed = ({ value, children }: { value: unknown; children: Children }) => (
  <Watch>
    <Select defaultValue={value} name="any">
      <SelectTrigger aria-label="Any"><SelectValue /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>{children}</SelectContent>
    </Select>
  </Watch>
);
export const Numbers = () => <Typed value={2}><SelectItem value={1}>One</SelectItem><SelectItem value={2}>Two</SelectItem></Typed>;
export const Objects = () => (
  <Typed value={{ value: "ca", label: "Canada" }}>
    <SelectItem value={{ value: "ca", label: "Canada" }}>Canada</SelectItem>
    <SelectItem value={{ value: "us", label: "United States" }}>USA</SelectItem>
  </Typed>
);

const people = [{ id: 1, name: "Ada" }, { id: 2, name: "Grace" }];
export const Custom = () => (
  <Watch>
    <Select
      name="person"
      defaultValue={{ id: 2, name: "?" }}
      itemToStringLabel={(person) => person.name.toUpperCase()}
      itemToStringValue={(person) => `person-${person.id}`}
      isItemEqualToValue={(item, value) => item.id === value.id}
    >
      <SelectTrigger aria-label="Person"><SelectValue /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>{people.map((person) => <SelectItem value={person}>{person.name}</SelectItem>)}</SelectContent>
    </Select>
  </Watch>
);

const rich = [{ value: "a", label: <b>Bold</b> }, { value: "b", label: <i>Slanted</i> }];
export const Rich = () => (
  <Watch>
    <Select items={rich} defaultValue="a">
      <SelectTrigger aria-label="Rich"><SelectValue placeholder={<u>None</u>} /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}><SelectItem value="a">A</SelectItem><SelectItem value="b">B</SelectItem></SelectContent>
    </Select>
  </Watch>
);
export const Record = () => (
  <Watch>
    <Select items={{ a: "Letter A", b: "Letter B" }} defaultValue="a">
      <SelectTrigger aria-label="Letter"><SelectValue /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}><SelectItem value="a">A</SelectItem><SelectItem value="b">B</SelectItem></SelectContent>
    </Select>
  </Watch>
);
export const Written = () => (
  <Watch>
    <Select items={plain} defaultValue="apple">
      <SelectTrigger aria-label="Fruit"><SelectValue children={(value: string) => `It is ${value}`} /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>{plain.map((item) => <SelectItem value={item.value}>{item.label}</SelectItem>)}</SelectContent>
    </Select>
  </Watch>
);
export const Fixed = () => (
  <Watch>
    <Select items={plain} defaultValue="apple">
      <SelectTrigger aria-label="Fruit"><SelectValue>Always</SelectValue></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>{plain.map((item) => <SelectItem value={item.value}>{item.label}</SelectItem>)}</SelectContent>
    </Select>
  </Watch>
);

const Rows = ({ start, top }: { start: string; top: number }) => (
  <div style={`margin:${top}px 200px 0`}>
    <Select items={many} defaultValue={start}>
      <SelectTrigger aria-label="Row"><SelectValue /></SelectTrigger>
      <SelectContent>{many.map((item) => <SelectItem value={item.value}>{item.label}</SelectItem>)}</SelectContent>
    </Select>
  </div>
);
export const LongTop = () => <Rows start="row-1" top={300} />;
export const LongMiddle = () => <Rows start="row-30" top={300} />;
export const LongEnd = () => <Rows start="row-60" top={300} />;
export const NearTop = () => <Rows start="row-30" top={-35} />;

const Middle = ({ children }: { children: Children }) => <div style="padding:300px">{children}</div>;
export const Aligned = () => <Middle><Fruit list={plain} defaultValue="banana" /></Middle>;
export const AlignedRtl = () => <div dir="rtl"><Middle><Fruit list={plain} defaultValue="banana" /></Middle></div>;
export const Offset = () => <Middle><Fruit content={{ alignItemWithTrigger: false, side: "right", align: "start", sideOffset: 12, alignOffset: 7 }} /></Middle>;

export const Labelled = () => (
  <Watch>
    <Field>
      <FieldLabel for="fruit-trigger">Your fruit</FieldLabel>
      <Select items={fruits}>
        <SelectTrigger id="fruit-trigger" aria-invalid="true"><SelectValue /></SelectTrigger>
        <SelectContent>{fruits.map((item) => <SelectItem value={item.value}>{item.label}</SelectItem>)}<SelectSeparator /></SelectContent>
      </Select>
    </Field>
  </Watch>
);

export const Handler = () => (
  <div>
  <Watch>
    <Select items={plain}>
      <SelectTrigger aria-label="Fruit"><SelectValue placeholder="Choose" /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        <SelectItem value="apple" onClick={() => record("click", "apple")}>Apple</SelectItem>
        <SelectItem value="banana" onClick={(event) => event.preventDefault()}>Banana</SelectItem>
      </SelectContent>
    </Select>
  </Watch>
  </div>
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
