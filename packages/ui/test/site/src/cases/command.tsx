import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
  type CommandProps,
  CommandSeparator,
  CommandShortcut,
} from "@statosphere/ui/command";
import { record } from "../record";

export const Basic = () => (
  <Command class="root">
    <CommandInput placeholder="Search…" class="input" />
    <CommandList class="list">
      <CommandEmpty class="empty">No results.</CommandEmpty>
      <CommandItem keywords={["key"]} onSelect={(value) => record("select", value)} class="item">
        Item
      </CommandItem>
      <CommandItem value="xxx" class="item">
        Value
      </CommandItem>
    </CommandList>
  </Command>
);

export const Numeric = () => (
  <Command>
    <CommandInput />
    <CommandList>
      <CommandItem value="removed">To be removed</CommandItem>
      <CommandItem value="foo.bar112.value">Not to be removed</CommandItem>
    </CommandList>
  </Command>
);

export function Groups() {
  let search = $state("");
  let forced = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (forced = !forced)}>
        Force
      </button>
      <Command>
        <CommandInput value={search} onValueChange={(value) => (search = value)} />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Animals">
            <CommandItem>Giraffe</CommandItem>
            <CommandItem>Chicken</CommandItem>
          </CommandGroup>
          <CommandGroup forceMount={forced} heading="Letters">
            <CommandItem>A</CommandItem>
            <CommandItem>B</CommandItem>
            <CommandItem>Z</CommandItem>
          </CommandGroup>
          {search && (
            <CommandGroup heading="Numbers">
              <CommandItem>One</CommandItem>
              <CommandItem>Two</CommandItem>
              <CommandItem>Three</CommandItem>
            </CommandGroup>
          )}
        </CommandList>
      </Command>
    </div>
  );
}

export function Items() {
  let first = $state(true);
  let second = $state(false);
  let many = $state(false);
  let forced = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (second = !second)}>
        Toggle B
      </button>
      <button type="button" onClick={() => (first = !first)}>
        Toggle A
      </button>
      <button type="button" onClick={() => (many = !many)}>
        Toggle many
      </button>
      <button type="button" onClick={() => (forced = !forced)}>
        Force A
      </button>
      <Command>
        <CommandInput />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          {first && <CommandItem forceMount={forced}>A</CommandItem>}
          {many && <CommandItem>1</CommandItem>}
          {many && <CommandItem>2</CommandItem>}
          {many && <CommandItem>3</CommandItem>}
          {second && <CommandItem>B</CommandItem>}
        </CommandList>
      </Command>
    </div>
  );
}

export function Counted() {
  let count = $state(0);
  return (
    <div>
      <button type="button" onClick={() => (count += 1)}>
        Increment
      </button>
      <Command>
        <CommandInput />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandItem value={`Item A ${count}`}>{`Item A ${count}`}</CommandItem>
          <CommandItem>{`Item B ${count}`}</CommandItem>
        </CommandList>
      </Command>
    </div>
  );
}

function Keys(props: Omit<CommandProps, "children">) {
  return (
    <Command {...props}>
      <CommandInput />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandItem value="disabled" disabled onSelect={(value) => record("select", value)}>
          Disabled
        </CommandItem>
        <CommandItem value="first" onSelect={(value) => record("select", value)}>
          First
        </CommandItem>
        <CommandGroup heading="Letters">
          <CommandItem>A</CommandItem>
          <CommandItem>B</CommandItem>
          <CommandItem>Z</CommandItem>
        </CommandGroup>
        <CommandGroup heading="Fruits">
          <CommandItem>Apple</CommandItem>
          <CommandItem>Banana</CommandItem>
          <CommandItem>Orange</CommandItem>
          <CommandItem disabled>Dragon Fruit</CommandItem>
          <CommandItem>Pear</CommandItem>
        </CommandGroup>
        <CommandItem value="last">Last</CommandItem>
        <CommandItem value="disabled-3" disabled>
          Disabled 3
        </CommandItem>
      </CommandList>
    </Command>
  );
}
export const Keyboard = () => <Keys />;
export const NoVim = () => <Keys vimBindings={false} />;
export const Loop = () => <Keys loop />;
export const Still = () => <Keys disablePointerSelection />;
export const Preset = () => <Keys defaultValue=" Banana " />;
export const Recorded = () => <Keys label="Palette" onValueChange={(value) => record("value", value)} />;
export const Refused = () => (
  <Keys
    onValueChange={(value, event) => {
      if (value === "A") event.preventDefault();
    }}
  />
);
export const Swallowed = () => <Keys onKeyDown={(event) => event.preventDefault()} />;

function Bound({ start, filter = true }: { start: string; filter?: boolean }) {
  let value = $state(start);
  let search = $state("");
  return (
    <div>
      <output data-testid="value">{value}</output>
      <output data-testid="search">{search}</output>
      <button type="button" onClick={() => (value = "anteater")}>
        Change value
      </button>
      <button type="button" onClick={() => (search = "eat")}>
        Change search
      </button>
      <Command shouldFilter={filter} value={value} onValueChange={(next) => (value = next)}>
        <CommandInput value={search} onValueChange={(next) => (search = next)} />
        <CommandList>
          <CommandItem>ant</CommandItem>
          <CommandItem>anteater</CommandItem>
        </CommandList>
      </Command>
    </div>
  );
}
export const Controlled = () => <Bound start="ant" />;
export const ControlledElsewhere = () => <Bound start="anteater" />;
export const Unfiltered = () => <Bound start="ant" filter={false} />;

export const Sorted = () => (
  <Command>
    <CommandInput />
    <CommandList>
      <CommandEmpty>No results.</CommandEmpty>
      <CommandGroup heading="Far">
        <CommandItem>Tab one</CommandItem>
        <CommandItem>Trip to one</CommandItem>
      </CommandGroup>
      <CommandSeparator class="plain" />
      <CommandSeparator class="always" alwaysRender />
      <CommandGroup heading="Near">
        <CommandItem>Hotel</CommandItem>
        <CommandItem>To</CommandItem>
      </CommandGroup>
      <CommandItem>Stone oak</CommandItem>
      <CommandItem>Total</CommandItem>
    </CommandList>
  </Command>
);

export const Long = () => (
  <div style={{ width: "300px", height: "200px" }}>
    <Command>
      <CommandInput />
      <CommandList style={{ height: "120px" }}>
        {["One", "Two", "Three"].map((heading) => (
          <CommandGroup heading={heading}>
            {["a", "b", "c", "d", "e", "f"].map((letter) => (
              <CommandItem>{`${heading} ${letter}`}</CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </Command>
  </div>
);
export const LongPreset = () => (
  <div style={{ width: "300px", height: "200px", "margin-top": "2000px" }}>
    <Command defaultValue="n9">
      <CommandInput />
      <CommandList style={{ height: "120px" }}>
        {["n1", "n2", "n3", "n4", "n5", "n6", "n7", "n8", "n9", "n10"].map((name) => (
          <CommandItem>{name}</CommandItem>
        ))}
      </CommandList>
    </Command>
  </div>
);

export const Loading = () => (
  <Command>
    <CommandInput />
    <CommandList>
      <CommandLoading progress={40}>Hang on…</CommandLoading>
      <CommandItem>Apple</CommandItem>
    </CommandList>
  </Command>
);

export const InDialog = () => (
  <div>
    <button type="button" commandfor="palette" command="show-modal">
      Open
    </button>
    <CommandDialog id="palette">
      <Command>
        <CommandInput placeholder="Search…" />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandItem onSelect={(value) => record("select", value)}>
            Item
            <CommandShortcut>I</CommandShortcut>
          </CommandItem>
          <CommandItem value="xxx">Value</CommandItem>
        </CommandList>
      </Command>
    </CommandDialog>
  </div>
);

function Rows() {
  let names = $state(["Pear", "Apple"]);
  return (
    <div class="contents">
      <button type="button" onClick={() => (names = [...names, "Peach", "Plum"])}>
        More
      </button>
      <button type="button" onClick={() => (names = names.slice(1))}>
        Fewer
      </button>
      {names.map((name) => (
        <div key={name} data-slot="command-item" role="option" aria-selected="false">
          {name}
        </div>
      ))}
    </div>
  );
}
export const Added = () => (
  <Command>
    <CommandInput />
    <CommandList>
      <CommandEmpty>No results.</CommandEmpty>
      <Rows />
    </CommandList>
  </Command>
);
