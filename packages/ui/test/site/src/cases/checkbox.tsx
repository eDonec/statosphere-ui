import { Checkbox } from "@statosphere/ui/checkbox";
import { Form } from "../form";
import { record } from "../record";

export const Plain = () => <Checkbox aria-label="Box" />;
export const Role = () => <Checkbox data-testid="box" role="switch" />;
export const Required = () => <Checkbox aria-label="Box" required />;
export const Disabled = () => <Checkbox aria-label="Box" disabled />;
export const ReadOnly = () => <Checkbox aria-label="Box" readOnly />;
export const Named = () => <Checkbox aria-label="Box" name="field" id="box" />;
export const Valued = () => <Checkbox aria-label="Box" value="1" />;
export const Hooks = () => <Checkbox aria-label="Box" defaultChecked disabled readOnly required />;

export function Outside() {
  let on = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (on = !on)}>
        Toggle
      </button>
      <Checkbox aria-label="Box" checked={on} />
    </div>
  );
}

export function Controlled() {
  let on = $state(false);
  return (
    <div>
      <Checkbox aria-label="Box" checked={on} onCheckedChange={(next) => (on = next)} />
      <output>{on ? "on" : "off"}</output>
    </div>
  );
}

export function Unlocked() {
  let locked = $state(true);
  return (
    <div>
      <button type="button" onClick={() => (locked = false)}>
        Unlock
      </button>
      <Checkbox aria-label="Box" defaultChecked required disabled={locked} readOnly={locked} />
    </div>
  );
}

export function Changes() {
  return <Checkbox aria-label="Box" onClick={() => record("click")} onCheckedChange={(checked, event) => record("change", checked, event.shiftKey)} />;
}

export function Cancels() {
  return (
    <Checkbox
      aria-label="Box"
      onCheckedChange={(checked, event) => {
        record("change", checked);
        event.preventDefault();
      }}
    />
  );
}

export function KeyPrevented() {
  return (
    <Form>
      <Inner />
    </Form>
  );
}

function Inner() {
  return <Checkbox aria-label="Box" name="field" onKeyDown={(event) => event.preventDefault()} />;
}

export function AncestorPrevents() {
  return (
    <div
      onKeyDown={(event) => {
        record("keydown", event.defaultPrevented);
        event.preventDefault();
      }}
    >
      <Form>
        <Checkbox aria-label="Box" name="field" />
      </Form>
    </div>
  );
}

export const LabelWrapping = () => (
  <label data-testid="label">
    <Checkbox />
    Toggle
  </label>
);
export const LabelWrappingReadOnly = () => (
  <label data-testid="label">
    <Checkbox readOnly />
    Toggle
  </label>
);
export const LabelLinked = () => (
  <div>
    <label data-testid="label" for="box">
      Toggle
    </label>
    <Checkbox id="box" />
  </div>
);

export function LabelMoves() {
  let id = $state("a");
  return (
    <div>
      <label for="a">Label A</label>
      <label for="b">Label B</label>
      <Checkbox id={id} />
      <button type="button" onClick={() => (id = "b")}>
        Move
      </button>
    </div>
  );
}

export const InForm = () => (
  <Form>
    <Checkbox aria-label="Box" name="field" />
  </Form>
);
export const InFormRequired = () => (
  <Form>
    <Checkbox aria-label="Box" name="field" required />
  </Form>
);
export const InFormReadOnly = () => (
  <Form>
    <Checkbox aria-label="Box" name="field" readOnly />
  </Form>
);
export const InFormWithoutSubmit = () => (
  <Form noSubmit>
    <Checkbox aria-label="Box" name="field" />
  </Form>
);
export const InFormDefaultDisabled = () => (
  <Form disabledFirst>
    <Checkbox aria-label="Box" name="field" />
  </Form>
);
export const ExternalForm = () => (
  <Form id="outside" external>
    <Checkbox aria-label="Box" name="field" form="outside" />
  </Form>
);
export const ExternalFormUnchecked = () => (
  <Form id="outside" external>
    <Checkbox aria-label="Box" name="field" form="outside" uncheckedValue="off" />
  </Form>
);
export const InFormUnchecked = () => (
  <Form>
    <Checkbox aria-label="Box" name="field" uncheckedValue="off" />
  </Form>
);
export const InFormUncheckedCustom = () => (
  <Form>
    <Checkbox aria-label="Box" name="field" value="yes" uncheckedValue="no" />
  </Form>
);
export const InFormUncheckedDisabled = () => (
  <Form>
    <Checkbox aria-label="Box" name="field" uncheckedValue="off" disabled />
  </Form>
);
export const BesideNative = () => (
  <div>
    <Form>
      <input type="checkbox" aria-label="Native" name="field" />
    </Form>
    <Form>
      <Checkbox aria-label="Box" name="field" />
    </Form>
  </div>
);
export const InFormDefaultChecked = () => (
  <Form>
    <Checkbox aria-label="Box" name="field" defaultChecked />
  </Form>
);

export const Indeterminate = () => <Checkbox aria-label="Box" indeterminate />;
export const IndeterminateChecked = () => <Checkbox aria-label="Box" indeterminate checked />;
export function IndeterminateToggles() {
  let some = $state(true);
  return (
    <div>
      <Checkbox aria-label="Box" indeterminate={some} />
      <button type="button" onClick={() => (some = !some)}>
        Toggle
      </button>
    </div>
  );
}

export const Forwards = () => <Checkbox aria-label="Box" lang="fr" data-foobar="given" data-testid="root" style={{ color: "green" }} class="test-class" />;
