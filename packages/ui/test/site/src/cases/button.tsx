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
