import * as button from "./button";
import * as dialog from "./dialog";

export const cases = { button, dialog } as Record<string, Record<string, () => JSX.Element>>;
