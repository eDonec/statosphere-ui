import type { Children } from "statosphere";
import { record } from "./record";

export function Form({ children, noSubmit = false, disabledFirst = false, id, external = false }: { children?: Children; noSubmit?: boolean; disabledFirst?: boolean; id?: string; external?: boolean }) {
  return (
    <div>
      <form
        id={id}
        data-testid="form"
        onSubmit={(event) => {
          event.preventDefault();
          record("submit", new FormData(event.currentTarget).getAll("field"), event.submitter?.id ?? null);
        }}
      >
        {!external && children}
        {disabledFirst && (
          <button type="submit" disabled>
            Disabled
          </button>
        )}
        {!noSubmit && (
          <button id="submit" type="submit" onClick={() => record("submit-click")}>
            Submit
          </button>
        )}
        <button type="reset">Reset</button>
      </form>
      {external && children}
    </div>
  );
}
