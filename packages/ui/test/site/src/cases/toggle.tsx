import { Toggle } from "@statosphere/ui/toggle";
import { record } from "../record";

export const Plain = () => <Toggle defaultPressed={false}>Bold</Toggle>;

export function Controlled() {
  let on = $state(false);
  return (
    <div>
      <input type="checkbox" checked={on} onChange={() => (on = !on)} />
      <Toggle pressed={on}>Bold</Toggle>
    </div>
  );
}
export function Changes() {
  return (
    <Toggle defaultPressed={false} onPressedChange={(pressed) => record("change", pressed)}>
      Bold
    </Toggle>
  );
}
export function Cancels() {
  return <Toggle onPressedChange={(_, event) => event.preventDefault()}>Bold</Toggle>;
}
export function Disabled() {
  return (
    <Toggle disabled onPressedChange={(pressed) => record("change", pressed)}>
      Bold
    </Toggle>
  );
}

export const Forwards = () => <Toggle lang="fr" data-foobar="given" data-testid="root" style={{ color: "green" }} class="test-class">Bold</Toggle>;
