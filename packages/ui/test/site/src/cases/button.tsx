import { Button } from "@statosphere/ui/button";
import { record } from "../record";

export const Plain = () => <Button>Save</Button>;

export const Disabled = () => (
  <div>
    <Button
      disabled
      onClick={() => record("event", "click")}
      onMouseDown={() => record("event", "mousedown")}
      onPointerDown={() => record("event", "pointerdown")}
      onKeyDown={() => record("event", "keydown")}
    >
      Save
    </Button>
  </div>
);

export function FocusableWhenDisabled() {
  let disabled = $state(true);
  return (
    <div>
      <Button
        disabled={disabled}
        focusableWhenDisabled
        onClick={() => record("event", "click")}
        onMouseDown={() => record("event", "mousedown")}
        onPointerDown={() => record("event", "pointerdown")}
        onKeyDown={() => record("event", "keydown")}
        onMouseMove={() => record("move")}
      >
        Save
      </Button>
      <button type="button" onClick={() => (disabled = false)}>
        Allow
      </button>
    </div>
  );
}
