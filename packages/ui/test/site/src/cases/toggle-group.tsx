import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";
import { record } from "../record";

const Items = ({ values = ["one", "two"] }: { values?: string[] }) => (
  <>
    {values.map((value) => (
      <ToggleGroupItem value={value}>{value}</ToggleGroupItem>
    ))}
  </>
);

export const Labelled = () => <ToggleGroup aria-label="My Toggle Group" />;
export const Plain = () => (
  <ToggleGroup>
    <Items />
  </ToggleGroup>
);
export const Two = () => (
  <ToggleGroup defaultValue={["two"]}>
    <Items />
  </ToggleGroup>
);
export const One = () => (
  <ToggleGroup defaultValue={["one"]}>
    <Items />
  </ToggleGroup>
);
export const Multiple = () => (
  <ToggleGroup multiple defaultValue={["one"]}>
    <Items />
  </ToggleGroup>
);
export const Disabled = () => (
  <ToggleGroup disabled>
    <Items />
  </ToggleGroup>
);
export const Vertical = () => (
  <ToggleGroup orientation="vertical">
    <Items />
  </ToggleGroup>
);
export const NoLoop = () => (
  <ToggleGroup loopFocus={false}>
    <Items />
  </ToggleGroup>
);
export const Keys_ltr_horizontal = () => (
  <div dir="ltr">
    <ToggleGroup orientation="horizontal">
      <Items values={["one", "two", "three"]} />
    </ToggleGroup>
  </div>
);
export const Keys_ltr_vertical = () => (
  <div dir="ltr">
    <ToggleGroup orientation="vertical">
      <Items values={["one", "two", "three"]} />
    </ToggleGroup>
  </div>
);
export const Keys_rtl_horizontal = () => (
  <div dir="rtl">
    <ToggleGroup orientation="horizontal">
      <Items values={["one", "two", "three"]} />
    </ToggleGroup>
  </div>
);
export const Keys_rtl_vertical = () => (
  <div dir="rtl">
    <ToggleGroup orientation="vertical">
      <Items values={["one", "two", "three"]} />
    </ToggleGroup>
  </div>
);
export const Unvalued = () => (
  <ToggleGroup>
    <ToggleGroupItem>First</ToggleGroupItem>
    <ToggleGroupItem value="">Second</ToggleGroupItem>
  </ToggleGroup>
);
export const UnvaluedMultiple = () => (
  <ToggleGroup multiple>
    <ToggleGroupItem value="">First</ToggleGroupItem>
    <ToggleGroupItem>Second</ToggleGroupItem>
  </ToggleGroup>
);
export const DisabledItem = () => (
  <ToggleGroup>
    <ToggleGroupItem value="one">one</ToggleGroupItem>
    <ToggleGroupItem value="two" disabled>
      two
    </ToggleGroupItem>
    <ToggleGroupItem value="three">three</ToggleGroupItem>
  </ToggleGroup>
);

export function Controlled() {
  let value = $state<readonly string[]>(["two"]);
  return (
    <div>
      <input aria-label="Value" onInput={(event) => (value = [event.currentTarget.value])} />
      <ToggleGroup value={value}>
        <Items />
      </ToggleGroup>
    </div>
  );
}
export function Changes() {
  return (
    <ToggleGroup onValueChange={(value) => record("change", value)}>
      <Items />
    </ToggleGroup>
  );
}
export function Cancels() {
  return (
    <ToggleGroup
      onValueChange={(value, event) => {
        record("change", value);
        event.preventDefault();
      }}
    >
      <Items />
    </ToggleGroup>
  );
}
export function CancelsItem() {
  return (
    <ToggleGroup onValueChange={(value) => record("change", value)}>
      <ToggleGroupItem value="one" onPressedChange={(_, event) => event.preventDefault()}>
        one
      </ToggleGroupItem>
      <ToggleGroupItem value="two">two</ToggleGroupItem>
    </ToggleGroup>
  );
}

export const Spaced = () => <ToggleGroup spacing={4} data-testid="root" />;

export const Forwards = () => (
  <ToggleGroup lang="fr" data-foobar="given" data-testid="root" style={{ color: "green" }} class="test-class">
    <ToggleGroupItem value="a" lang="fr" data-foobar="given" data-testid="item" style={{ color: "green" }} class="test-class">
      A
    </ToggleGroupItem>
  </ToggleGroup>
);

export const Presses = () => (
  <form
    onClickCapture={(event) => record("click", (event.target as HTMLButtonElement).type)}
    onSubmit={(event) => {
      event.preventDefault();
      record("submit");
    }}
    onReset={() => record("reset")}
  >
    <ToggleGroup>
      {(["button", "submit", "reset"] as const).map((type) => (
        <ToggleGroupItem value={type} type={type}>
          {type}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  </form>
);
