import type { Children } from "statosphere";
import { Field, FieldLabel } from "@statosphere/ui/field";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { Select, SelectContent, type SelectContentProps, SelectGroup, SelectItem, SelectLabel, type SelectProps, SelectSeparator, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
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

export const Open = () => <Watch><Fruit defaultOpen content={below} /></Watch>;
export const External = () => (
  <div>
    <Watch><i id="inside">Inside</i></Watch>
    <form id="other" onSubmit={(event) => { event.preventDefault(); record("other", [...new FormData(event.currentTarget)]); }}>
      <button type="submit">Send other</button>
    </form>
    <Fruit defaultValue="apple" form="other" autoComplete="country-name" />
    <Fruit multiple name="more" list={plain} defaultValue={["cherry", "apple"]} form="other" />
  </div>
);
export const DisabledMultiple = () => <Watch><Fruit multiple disabled list={plain} defaultValue={["cherry", "apple"]} /></Watch>;
export const PeopleMultiple = () => (
  <Watch>
    <Select
      multiple
      name="person"
      defaultValue={[{ id: 2, name: "?" }]}
      itemToStringLabel={(person) => person.name.toUpperCase()}
      itemToStringValue={(person) => `person-${person.id}`}
      isItemEqualToValue={(item, value) => item.id === value.id}
    >
      <SelectTrigger aria-label="People"><SelectValue placeholder="Nobody" /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>{people.map((person) => <SelectItem value={person}>{person.name}</SelectItem>)}</SelectContent>
    </Select>
  </Watch>
);
const Letters = ({ value, items, several = false, write, placeholder }: { value?: string | string[] | null; items?: SelectProps<string>["items"]; several?: boolean; write?: Children | ((value: string[]) => Children); placeholder?: Children }) => (
  <Watch>
    <Select items={items} multiple={several} defaultValue={value}>
      <SelectTrigger aria-label="Letter"><SelectValue placeholder={placeholder} children={write} /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}><SelectItem value="a">A</SelectItem><SelectItem value="b">B</SelectItem></SelectContent>
    </Select>
  </Watch>
);
const letters = { a: "Letter A", b: "Letter B" };
export const RecordUnknown = () => <Letters items={letters} value="z" />;
export const RecordRich = () => <Letters items={{ a: <b>Bold</b>, b: <i>Slanted</i> }} value="a" />;
export const RecordNull = () => <Letters items={{ null: "None", ...letters }} placeholder="Choose" />;
export const RecordEmpty = () => <Letters items={letters} placeholder={<u>Choose</u>} />;
export const RecordMultiple = () => <Letters items={letters} several value={["b", "a"]} />;
export const RichMultiple = () => <Letters items={rich} several value={["a", "b"]} />;
export const RawMultiple = () => <Letters several value={["b", "a"]} />;
export const WrittenMultiple = () => <Letters several value={["b", "a"]} write={(value) => `${value.length} letters`} />;
export const FixedMultiple = () => <Letters items={letters} several value={["b", "a"]} write="Always" />;
const towns = [{ label: "New Jersey", value: "nj" }, { label: "New York", value: "ny" }, { label: "Boston", value: "bo" }, { label: "Bbronx", value: "bb" }, { label: "Baltimore", value: "ba" }];
export const Towns = () => <Watch><Fruit list={towns} off={["bb"]} content={below} /></Watch>;
export const InPopover = () => (
  <Popover>
    <PopoverTrigger>Open popover</PopoverTrigger>
    <PopoverContent><Fruit modal={false} /></PopoverContent>
  </Popover>
);

export const Named = () => <Watch><Fruit id="mine" list={plain} content={{ ...below, id: "own-popup" }} /></Watch>;
export const Bare = () => <Fruit id="mine" name={undefined} list={plain} />;
const methods = [{ id: "", name: "Default" }, { id: "express", name: "Express" }];
export const EmptyKey = () => (
  <Select defaultValue={methods[0]} itemToStringValue={(item) => item.id} itemToStringLabel={(item) => item.name}>
    <SelectTrigger aria-label="Fruit"><SelectValue /></SelectTrigger>
    <SelectContent>{methods.map((item) => <SelectItem value={item}>{item.name}</SelectItem>)}</SelectContent>
  </Select>
);
export const NullLabel = () => <Fruit list={[{ value: null, label: null as unknown as string }, ...plain]} placeholder="Choose" />;
export const Rest = () => <Watch><Fruit list={plain} defaultValue="banana" content={below} /></Watch>;
export const TouchWide = () => <Watch><Fruit list={plain} content={{ style: { width: "calc(100vw - 10px)", "max-width": "none" } }} /></Watch>;
export const AlignedNone = () => <Middle><Fruit list={plain} defaultValue="durian" /></Middle>;
export const AlignedNoneRtl = () => <div dir="rtl"><Middle><Fruit list={plain} defaultValue="durian" /></Middle></div>;
export const InModalPopover = () => (
  <Popover modal>
    <PopoverTrigger>Open popover</PopoverTrigger>
    <PopoverContent><Fruit modal={false} /></PopoverContent>
  </Popover>
);
export const ModalInPopover = () => (
  <Popover>
    <PopoverTrigger>Open popover</PopoverTrigger>
    <PopoverContent><Fruit defaultValue="banana" /></PopoverContent>
  </Popover>
);

const look = { lang: "fr", class: "custom", style: { color: "rgb(0, 128, 0)" } } as const;
export const Parts = () => (
  <Select items={plain} defaultValue="apple" defaultOpen>
    <SelectTrigger aria-label="Fruit" data-testid="trigger" {...look}><SelectValue data-testid="value" {...look} /></SelectTrigger>
    <SelectContent alignItemWithTrigger={false} data-testid="popup" {...look}>
      <SelectGroup data-testid="group" {...look}>
        <SelectLabel data-testid="label" {...look}>Label</SelectLabel>
        <SelectItem data-testid="item" value="apple" {...look}>Apple</SelectItem>
      </SelectGroup>
      <SelectSeparator data-testid="separator" {...look} />
    </SelectContent>
  </Select>
);
