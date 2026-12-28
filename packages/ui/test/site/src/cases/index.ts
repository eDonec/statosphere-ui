import * as button from "./button";
import * as codeBlock from "./code-block";
import * as dialog from "./dialog";

export const cases = { button, "code-block": codeBlock, dialog } as Record<string, Record<string, () => JSX.Element>>;
