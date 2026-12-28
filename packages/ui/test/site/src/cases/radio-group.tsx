import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group";
import { Form } from "../form";
import { record } from "../record";

const Items = ({ values = ["a", "b", "c"] }: { values?: string[] }) => (
  <>
    {values.map((value) => (
      <RadioGroupItem value={value} aria-label={value} />
    ))}
  </>
);

export const Role = () => <RadioGroup role="switch" data-testid="group" />;
export const Id = () => <RadioGroup id="group-id" />;
export const Empty = () => <RadioGroup />;
export const Plain = () => (
  <RadioGroup data-testid="group">
    <Items />
  </RadioGroup>
);
export const Between = () => (
  <div>
    <button type="button">Before</button>
    <RadioGroup>
      <Items />
    </RadioGroup>
    <button type="button">After</button>
  </div>
);
export const BetweenRtl = () => (
  <div dir="rtl">
    <button type="button">Before</button>
    <RadioGroup>
      <Items />
    </RadioGroup>
    <button type="button">After</button>
  </div>
);
export const Chosen = () => (
  <RadioGroup defaultValue="b">
    <Items values={["a", "b"]} />
  </RadioGroup>
);
export const Valued = () => (
  <RadioGroup value="test" data-testid="group">
    <Items values={["a"]} />
  </RadioGroup>
);
export const EmptyValue = () => (
  <RadioGroup>
    <RadioGroupItem value="" aria-label="none" />
    <RadioGroupItem value="a" aria-label="a" />
  </RadioGroup>
);
export const Named = () => (
  <RadioGroup name="radio-group">
    <Items values={["a"]} />
  </RadioGroup>
);
export const Disabled = () => (
  <RadioGroup disabled>
    <Items values={["a", ""]} />
  </RadioGroup>
);
export const DisabledItem = () => (
  <RadioGroup>
    <RadioGroupItem value="a" aria-label="a" disabled />
    <RadioGroupItem value="b" aria-label="b" />
  </RadioGroup>
);
export const ReadOnly = () => (
  <RadioGroup readOnly>
    <Items values={["", "b"]} />
  </RadioGroup>
);
export const Hooks = () => (
  <RadioGroup defaultValue="1" disabled readOnly required>
    <Items values={["1"]} />
  </RadioGroup>
);

export function Changes() {
  return (
    <RadioGroup onValueChange={(value, event) => record("change", value, event.shiftKey)}>
      <Items values={["a", "b"]} />
    </RadioGroup>
  );
}

export function Cancels() {
  return (
    <RadioGroup data-testid="group" onValueChange={(_, event) => event.preventDefault()}>
      <Items values={["a", "b"]} />
    </RadioGroup>
  );
}

export function Controlled() {
  let value = $state("a");
  return (
    <div>
      <RadioGroup value={value} onValueChange={(next) => (value = next)}>
        <Items />
      </RadioGroup>
      <button type="button" onClick={() => (value = "c")}>
        Choose c
      </button>
      <output>{value}</output>
    </div>
  );
}

export function LabelsWrapping() {
  return (
    <RadioGroup onValueChange={(value) => record("change", value)}>
      <label>
        <RadioGroupItem value="apple" />
        Apple
      </label>
      <label>
        <RadioGroupItem value="banana" />
        Banana
      </label>
    </RadioGroup>
  );
}

export function LabelsLinked() {
  return (
    <RadioGroup onValueChange={(value) => record("change", value)}>
      <div>
        <label for="apple">Apple</label>
        <RadioGroupItem value="apple" id="apple" />
      </div>
      <div>
        <label for="banana">Banana</label>
        <RadioGroupItem value="banana" id="banana" />
      </div>
    </RadioGroup>
  );
}

export function LabelMoves() {
  let id = $state("a");
  return (
    <div>
      <label for="a">Label A</label>
      <label for="b">Label B</label>
      <RadioGroup>
        <RadioGroupItem value="a" id={id} />
      </RadioGroup>
      <button type="button" onClick={() => (id = "b")}>
        Move
      </button>
    </div>
  );
}

export const InForm = () => (
  <Form>
    <RadioGroup name="field">
      <Items />
    </RadioGroup>
  </Form>
);
export const InFormDefault = () => (
  <Form>
    <RadioGroup name="field" defaultValue="b">
      <Items />
    </RadioGroup>
  </Form>
);
export const InFormRequired = () => (
  <Form>
    <RadioGroup name="field" required>
      <Items />
    </RadioGroup>
  </Form>
);
export const InFormUnnamed = () => (
  <Form>
    <RadioGroup defaultValue="b">
      <Items />
    </RadioGroup>
  </Form>
);
export const InFormDisabledChosen = () => (
  <Form>
    <RadioGroup name="field" defaultValue="a">
      <RadioGroupItem value="a" aria-label="a" disabled />
      <RadioGroupItem value="b" aria-label="b" />
    </RadioGroup>
  </Form>
);
export const ExternalForm = () => (
  <Form id="outside" external>
    <RadioGroup name="field" form="outside" defaultValue="b">
      <Items values={["a", "b"]} />
    </RadioGroup>
  </Form>
);

export function InFormToggledItem() {
  let off = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (off = !off)}>
        Toggle disabled
      </button>
      <Form>
        <RadioGroup name="field" defaultValue="a">
          <RadioGroupItem value="a" aria-label="a" disabled={off} />
          <RadioGroupItem value="b" aria-label="b" />
        </RadioGroup>
      </Form>
    </div>
  );
}

export const Forwards = () => (
  <RadioGroup lang="fr" data-foobar="given" data-testid="root" style={{ color: "green" }} class="test-class">
    <RadioGroupItem value="a" lang="fr" data-foobar="given" data-testid="item" style={{ color: "green" }} class="test-class" />
  </RadioGroup>
);

export function InFormAllDisabled() {
  let off = $state(true);
  return (
    <div>
      <Form>
        <RadioGroup name="group" required>
          <RadioGroupItem value="a" data-testid="a" disabled={off} />
          <RadioGroupItem value="b" data-testid="b" disabled={off} />
        </RadioGroup>
      </Form>
      <button type="button" onClick={() => (off = false)}>
        Enable
      </button>
    </div>
  );
}
