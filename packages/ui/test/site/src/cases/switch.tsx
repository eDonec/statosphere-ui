import { Switch } from "@statosphere/ui/switch";
import { Form } from "../form";
import { record } from "../record";

export const Plain = () => <Switch aria-label="Box" />;
export const Role = () => <Switch data-testid="box" role="checkbox" />;
export const Required = () => <Switch aria-label="Box" required />;
export const Disabled = () => <Switch aria-label="Box" disabled />;
export const ReadOnly = () => <Switch aria-label="Box" readOnly />;
export const Named = () => <Switch aria-label="Box" name="field" id="box" />;
export const Valued = () => <Switch aria-label="Box" value="1" />;
export const Hooks = () => <Switch aria-label="Box" defaultChecked disabled readOnly required />;

export function Outside() {
  let on = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (on = !on)}>
        Toggle
      </button>
      <Switch aria-label="Box" checked={on} />
    </div>
  );
}

export function Controlled() {
  let on = $state(false);
  return (
    <div>
      <Switch aria-label="Box" checked={on} onCheckedChange={(next) => (on = next)} />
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
      <Switch aria-label="Box" defaultChecked required disabled={locked} readOnly={locked} />
    </div>
  );
}

export function Changes() {
  return <Switch aria-label="Box" onClick={() => record("click")} onCheckedChange={(checked, event) => record("change", checked, event.shiftKey)} />;
}

export function Cancels() {
  return (
    <Switch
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
  return <Switch aria-label="Box" name="field" onKeyDown={(event) => event.preventDefault()} />;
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
        <Switch aria-label="Box" name="field" />
      </Form>
    </div>
  );
}

export const LabelWrapping = () => (
  <label data-testid="label">
    <Switch />
    Toggle
  </label>
);
export const LabelWrappingReadOnly = () => (
  <label data-testid="label">
    <Switch readOnly />
    Toggle
  </label>
);
export const LabelLinked = () => (
  <div>
    <label data-testid="label" for="box">
      Toggle
    </label>
    <Switch id="box" />
  </div>
);

export function LabelMoves() {
  let id = $state("a");
  return (
    <div>
      <label for="a">Label A</label>
      <label for="b">Label B</label>
      <Switch id={id} />
      <button type="button" onClick={() => (id = "b")}>
        Move
      </button>
    </div>
  );
}

export const InForm = () => (
  <Form>
    <Switch aria-label="Box" name="field" />
  </Form>
);
export const InFormRequired = () => (
  <Form>
    <Switch aria-label="Box" name="field" required />
  </Form>
);
export const InFormReadOnly = () => (
  <Form>
    <Switch aria-label="Box" name="field" readOnly />
  </Form>
);
export const InFormWithoutSubmit = () => (
  <Form noSubmit>
    <Switch aria-label="Box" name="field" />
  </Form>
);
export const InFormDefaultDisabled = () => (
  <Form disabledFirst>
    <Switch aria-label="Box" name="field" />
  </Form>
);
export const ExternalForm = () => (
  <Form id="outside" external>
    <Switch aria-label="Box" name="field" form="outside" />
  </Form>
);
export const ExternalFormUnchecked = () => (
  <Form id="outside" external>
    <Switch aria-label="Box" name="field" form="outside" uncheckedValue="off" />
  </Form>
);
export const InFormUnchecked = () => (
  <Form>
    <Switch aria-label="Box" name="field" uncheckedValue="off" />
  </Form>
);
export const InFormUncheckedCustom = () => (
  <Form>
    <Switch aria-label="Box" name="field" value="yes" uncheckedValue="no" />
  </Form>
);
export const InFormUncheckedDisabled = () => (
  <Form>
    <Switch aria-label="Box" name="field" uncheckedValue="off" disabled />
  </Form>
);
export const BesideNative = () => (
  <div>
    <Form>
      <input type="checkbox" aria-label="Native" name="field" />
    </Form>
    <Form>
      <Switch aria-label="Box" name="field" />
    </Form>
  </div>
);
export const InFormDefaultChecked = () => (
  <Form>
    <Switch aria-label="Box" name="field" defaultChecked />
  </Form>
);

export const Forwards = () => <Switch aria-label="Box" lang="fr" data-foobar="given" data-testid="root" style={{ color: "green" }} class="test-class" />;
