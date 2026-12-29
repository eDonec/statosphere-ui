import type { Children } from "statosphere";
import { Button } from "@statosphere/ui/button";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  type ComboboxContentProps,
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

function Fruit({ input, off, content, ...root }: Partial<ComboboxProps<string>> & { input?: ComboboxInputProps; off?: string[]; content?: ComboboxContentProps }) {
  return (
    <Combobox items={fruits} name="fruit" {...root}>
      <ComboboxInput aria-label="Fruit" placeholder="Pick a fruit" {...input} />
      <ComboboxContent {...content}>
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

const Search = ({ content, ...root }: Partial<ComboboxProps<string>> & { content?: ComboboxContentProps }) => (
  <Combobox items={fruits} name="fruit" {...root}>
    <ComboboxTrigger aria-label="Fruit" render={<Button variant="outline" class="w-64" />}>
      <ComboboxValue placeholder="Choose" />
    </ComboboxTrigger>
    <ComboboxContent {...content}>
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

const Outer = ({ children }: { children: Children }) => (
  <div
    onKeyDown={(event) => {
      if (event.key === "Escape") record("escape");
    }}
  >
    <Watch>{children}</Watch>
  </div>
);
export const Nothing = () =>
  <Outer>
    <Combobox items={[]}>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxContent>
        <ComboboxList />
      </ComboboxContent>
    </Combobox>
  </Outer>;
export const NothingSaid = () =>
  <Outer>
    <Combobox items={[]}>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxContent>
        <ComboboxEmpty>No results.</ComboboxEmpty>
        <ComboboxList />
      </ComboboxContent>
    </Combobox>
  </Outer>;

const inline = (root: Partial<ComboboxProps<string>> = {}) => (
  <Combobox items={fruits} inline name="fruit" {...root}>
    <ComboboxInput aria-label="Fruit" showTrigger={false} />
    <ComboboxEmpty>Nothing found.</ComboboxEmpty>
    {list()}
  </Combobox>
);
export const Inline = () => <Outer>{inline()}</Outer>;
export const InlineMultiple = () => <Watch>{inline({ multiple: true })}</Watch>;
export const InlineInDialog = () => (
  <Dialog>
    <DialogTrigger>Open dialog</DialogTrigger>
    <DialogContent>
      <DialogTitle>Fruit chooser</DialogTitle>
      {inline({ multiple: true })}
    </DialogContent>
  </Dialog>
);

export const Rows = () => (
  <Watch>
    <Combobox limit={2}>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxContent>
        <ComboboxList>
          <ComboboxItem value="apple">Apple</ComboboxItem>
          <ComboboxItem value="banana">Banana</ComboboxItem>
          <ComboboxItem value="cherry">Cherry</ComboboxItem>
          <ComboboxItem value="date">Date</ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  </Watch>
);
export const RowsAuto = () => (
  <Watch>
    <Combobox autoHighlight>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxContent>
        <ComboboxList>
          <ComboboxItem value="apple">Apple</ComboboxItem>
          <ComboboxItem value="banana">Banana</ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  </Watch>
);

const grouped = (limit: number) => (
  <Combobox items={zones} limit={limit}>
    <ComboboxInput aria-label="Zone" />
    <ComboboxContent>
      <ComboboxList
        children={(group: (typeof zones)[number]) => (
          <ComboboxGroup items={group.items}>
            <ComboboxLabel>{group.value}</ComboboxLabel>
            <ComboboxCollection children={(item: string) => <ComboboxItem value={item}>{item}</ComboboxItem>} />
          </ComboboxGroup>
        )}
      />
    </ComboboxContent>
  </Combobox>
);
export const LimitGroups = () => <Watch>{grouped(3)}</Watch>;
export const LimitNone = () => <Watch><Fruit limit={0} /></Watch>;
export const LimitAll = () => <Watch><Fruit limit={-1} /></Watch>;
export const Named = () => <Watch><Fruit id="mine" content={{ id: "own-popup" }} /></Watch>;
export const PopupNamed = () => <Watch><Search id="mine" content={{ id: "own-popup" }} /></Watch>;
export const PopupRequired = () => <Watch><Search required /></Watch>;
export const PopupDisabled = () => <Watch><Search disabled /></Watch>;
export const PopupReadOnly = () => <Watch><Search readOnly /></Watch>;
export const PopupTwo = () => <Watch><Search multiple defaultValue={["Cherry", "Apple"]} /></Watch>;
export const PopupRefused = () => <Watch refuse="change"><Search multiple /></Watch>;
export const InputDisabled = () => <Watch><Fruit disabled={false} input={{ disabled: true }} /></Watch>;
export const NotReadOnly = () => <Watch><Fruit readOnly={false} disabled={false} /></Watch>;
export const AutoComplete = () => <Watch><Fruit autoComplete="country-name" /></Watch>;
export const Wide = () => <Watch><Fruit modal content={{ style: { width: "calc(100vw - 10px)", "max-width": "none" } }} /></Watch>;
export const Narrow = () => <Watch><Fruit modal /></Watch>;
export const ModalFromStart = () => <Watch><Fruit modal defaultOpen /></Watch>;
export const Long = () => <Watch><Fruit defaultValue="Banana" defaultInputValue={"long ".repeat(80)} /></Watch>;

export const Around = () => (
  <Watch>
    <div class="p-6" data-testid="pad">
      <Fruit />
    </div>
  </Watch>
);

const films = [
  { id: 1, english: "Spirited Away" },
  { id: 2, english: "My Neighbor Totoro" },
  { id: 3, english: "Princess Mononoke" },
];
type Film = (typeof films)[number];
const compare = (item: Film, value: Film): boolean => {
  if (!item || !value || !films.includes(item)) throw new Error("The first argument is an item, the second a value, and none is empty.");
  return item.id === value.id;
};
const Films = ({ input, ...root }: Partial<ComboboxProps<Film>> & { input?: boolean }) => (
  <Combobox items={films} name="film" itemToStringLabel={(film) => film.english} itemToStringValue={(film) => `film-${film.id}`} isItemEqualToValue={compare} {...root}>
    {input === false ? (
      <ComboboxTrigger aria-label="Film" class="w-64">
        <ComboboxValue placeholder="Choose" />
      </ComboboxTrigger>
    ) : (
      <ComboboxInput aria-label="Film" />
    )}
    <ComboboxContent>
      {input === false && <ComboboxInput aria-label="Search" showTrigger={false} />}
      <ComboboxList children={(film: Film) => <ComboboxItem value={film}>Film {film.id}</ComboboxItem>} />
    </ComboboxContent>
  </Combobox>
);
export const Compared = () => <Watch><Films defaultValue={{ ...films[1]! }} /></Watch>;
export const ComparedMultiple = () => <Watch><Films multiple defaultValue={[{ ...films[0]! }, { ...films[1]! }]} /></Watch>;
export const ComparedPopup = () => <Watch><Films input={false} defaultValue={{ ...films[1]! }} /></Watch>;

export const Overlap = () => (
  <Watch>
    <Combobox name="code">
      <ComboboxInput aria-label="Fruit" />
      <ComboboxContent>
        <ComboboxList>
          <ComboboxItem value="none"><svg aria-hidden="true" /></ComboboxItem>
          <ComboboxItem value="first">CA</ComboboxItem>
          <ComboboxItem value="ca">Canada</ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  </Watch>
);

export const Clicks = () => (
  <Watch>
    <Combobox name="fruit">
      <ComboboxInput aria-label="Fruit" />
      <ComboboxContent>
        <ComboboxList>
          <ComboboxItem value="Apple" onClick={() => record("click", "Apple")}>Apple</ComboboxItem>
          <ComboboxItem
            value="Banana"
            onClick={(event) => {
              record("click", "Banana");
              event.preventDefault();
            }}
          >
            Banana
          </ComboboxItem>
          <ComboboxItem value="Page"><a href="/combobox/Basic/" onClick={(event) => event.preventDefault()}>Page</a></ComboboxItem>
          <ComboboxItem value="Place"><a href="#place">Place</a></ComboboxItem>
          <ComboboxItem value="Plain"><a>Plain</a></ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  </Watch>
);

const Refusing = ({ children }: { children: Children }) => (
  <ComboboxChip
    onMouseDown={(event) => {
      record("press");
      event.preventDefault();
    }}
  >
    {children}
  </ComboboxChip>
);
const Clicked = ({ children }: { children: Children }) => <ComboboxChip onClick={() => record("chip")}>{children}</ComboboxChip>;
export const ChipsRefuse = () => (
  <Watch>
    <Combobox multiple items={fruits} defaultValue={["Banana"]} name="fruit">
      <ComboboxChips class="w-96"
        onMouseDown={(event) => {
          record("press");
          event.preventDefault();
        }}
      >
        <ComboboxValue
          children={(values: string[]) => (
            <>
              {values.map((value) => <ComboboxChip>{value}</ComboboxChip>)}
              <ComboboxChipsInput aria-label="Fruits" />
            </>
          )}
        />
      </ComboboxChips>
      <ComboboxContent>{list()}</ComboboxContent>
    </Combobox>
  </Watch>
);
export const ChipRefuse = () => (
  <Watch>
    <Combobox multiple items={fruits} defaultValue={["Banana"]} name="fruit">
      <ComboboxChips class="w-96">
        <ComboboxValue
          children={(values: string[]) => (
            <>
              {values.map((value) => <Refusing>{value}</Refusing>)}
              <ComboboxChipsInput aria-label="Fruits" />
            </>
          )}
        />
      </ComboboxChips>
      <ComboboxContent>{list()}</ComboboxContent>
    </Combobox>
  </Watch>
);
export const ChipClick = () => (
  <Watch>
    <Combobox multiple items={fruits} defaultValue={["Banana"]} name="fruit">
      <ComboboxChips class="w-96">
        <ComboboxValue
          children={(values: string[]) => (
            <>
              {values.map((value) => <Clicked>{value}</Clicked>)}
              <ComboboxChipsInput aria-label="Fruits" />
            </>
          )}
        />
      </ComboboxChips>
      <ComboboxContent>{list()}</ComboboxContent>
    </Combobox>
  </Watch>
);
const summary = (write: (values: string[]) => Children) => (
  <Watch>
    <Combobox multiple items={fruits} defaultValue={["Cherry", "Apple", "Banana"]} name="fruit">
      <ComboboxChips class="w-96"><ComboboxValue children={write} /></ComboboxChips>
      <ComboboxContent>{list()}</ComboboxContent>
    </Combobox>
  </Watch>
);
export const NoChips = () => summary(() => <><span>Some</span><ComboboxChipsInput aria-label="Fruits" /></>);
export const FewChips = () => summary((values) => <>{values.slice(0, 2).map((value) => <ComboboxChip>{value}</ComboboxChip>)}<ComboboxChipsInput aria-label="Fruits" /></>);

const word = (root: Partial<ComboboxProps<any>>, children: Children, content: Children = null) => (
  <Combobox {...root}>
    <ComboboxTrigger>{children}</ComboboxTrigger>
    <ComboboxContent><ComboboxInput aria-label="Search" /><ComboboxList>{content}</ComboboxList></ComboboxContent>
  </Combobox>
);
const none = [{ value: null, label: "None" }, { value: "a", label: "A" }];
const styled = [{ value: "bold", label: <strong>Bold</strong> }, { value: "italic", label: <em>Italic</em> }];
const tell = (value: { label: string } | null) => <b>{value ? value.label : "null"}</b>;
const options = (items: { value: unknown; label: Children }[]) => items.map((item) => <ComboboxItem value={item}>{item.label}</ComboboxItem>);
export const Values = () => (
  <div class="grid gap-2">
    <div data-testid="function">{word({ items: countries, defaultValue: countries[0] }, <ComboboxValue children={tell} />)}</div>
    <div data-testid="function-none">{word({ items: countries }, <ComboboxValue placeholder="Not this" children={tell} />)}</div>
    <div data-testid="fixed">{word({ defaultValue: "x" }, <ComboboxValue>Custom text</ComboboxValue>)}</div>
    <div data-testid="fixed-node">{word({}, <ComboboxValue placeholder="Not this"><strong>Bold</strong> and <em>italic</em></ComboboxValue>)}</div>
    <div data-testid="label">{word({ defaultValue: { value: "x", label: "Label" } }, <ComboboxValue />)}</div>
    <div data-testid="label-node">{word({ items: styled, defaultValue: styled[0] }, <ComboboxValue />, options(styled))}</div>
    <div data-testid="label-null">{word({ defaultValue: { value: "x", label: null } }, <ComboboxValue />)}</div>
    <div data-testid="none">{word({ items: none }, <ComboboxValue placeholder="Not this" />, options(none))}</div>
    <div data-testid="none-in-group">{word({ items: [{ value: "options", items: none }] }, <ComboboxValue />)}</div>
    <div data-testid="none-without-label">{word({ items: [{ value: null, label: null }, none[1]] }, <ComboboxValue placeholder="Choose" />, <ComboboxItem value={null}>None</ComboboxItem>)}</div>
    <div data-testid="twice">{word({ items: [{ value: "x", label: "First" }, { value: "x", label: "Second" }], defaultValue: { value: "x", label: "First" } }, <ComboboxValue />)}</div>
    <div data-testid="in-group">{word({ items: [{ value: "options", items: none }], defaultValue: none[1] }, <ComboboxValue />)}</div>
    <div data-testid="several">{word({ multiple: true, items: countries, defaultValue: countries }, <ComboboxValue />)}</div>
    <div data-testid="several-nodes">{word({ multiple: true, items: styled, defaultValue: styled }, <ComboboxValue />, options(styled))}</div>
    <div data-testid="several-raw">{word({ multiple: true, defaultValue: ["serif", "mono"] }, <ComboboxValue />)}</div>
    <div data-testid="number">{word({ defaultValue: 42 }, <ComboboxValue />)}</div>
    <div data-testid="boolean">{word({ defaultValue: true }, <ComboboxValue />)}</div>
    <div data-testid="placeholder">{word({}, <ComboboxValue placeholder="Choose" />)}</div>
    <div data-testid="placeholder-node">{word({ multiple: true }, <ComboboxValue placeholder={<em>Choose</em>} />)}</div>
  </div>
);

const look = { lang: "fr", class: "custom", style: { color: "rgb(0, 128, 0)" } } as const;
export const Parts = () => (
  <div>
    <Combobox items={["One"]} defaultValue="One" defaultOpen>
      <ComboboxInput aria-label="Fruit" data-testid="input" lang="fr" style={{ color: "rgb(0, 128, 0)" }} showClear />
      <ComboboxContent data-testid="popup" {...look}>
        <ComboboxEmpty data-testid="empty" {...look}>Empty</ComboboxEmpty>
        <ComboboxList data-testid="list" {...look}>
          <ComboboxGroup data-testid="group" {...look}>
            <ComboboxLabel data-testid="label" {...look}>Label</ComboboxLabel>
            <ComboboxItem data-testid="item" value="One" {...look}>One</ComboboxItem>
          </ComboboxGroup>
          <ComboboxSeparator data-testid="separator" {...look} />
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
    <Combobox items={["Two"]} multiple defaultValue={["Two"]}>
      <ComboboxChips data-testid="chips" {...look}>
        <ComboboxValue
          children={(values: string[]) => (
            <>
              {values.map((value) => <ComboboxChip data-testid="chip" {...look}>{value}</ComboboxChip>)}
              <ComboboxChipsInput aria-label="Chips" data-testid="chips-input" {...look} />
            </>
          )}
        />
      </ComboboxChips>
      <ComboboxContent><ComboboxList><ComboboxItem value="Two">Two</ComboboxItem></ComboboxList></ComboboxContent>
    </Combobox>
    <Combobox items={["Three"]}>
      <ComboboxTrigger data-testid="trigger" {...look}>Three</ComboboxTrigger>
      <ComboboxContent><ComboboxInput aria-label="Search" /><ComboboxList><ComboboxItem value="Three">Three</ComboboxItem></ComboboxList></ComboboxContent>
    </Combobox>
  </div>
);

export const ListHandler = () => (
  <Combobox items={["Apple", "Banana"]}>
    <ComboboxInput aria-label="Fruit" />
    <ComboboxContent>
      <ComboboxList onPointerMove={() => record("move", true)}>{(name: string) => <ComboboxItem value={name}>{name}</ComboboxItem>}</ComboboxList>
    </ComboboxContent>
  </Combobox>
);
