import Preview from "../blocks/preview";
import Preview02 from "../blocks/preview-02";
import Preview03 from "../blocks/preview-03";

export interface Item {
  title: string;
  kind: "block" | "example";
  Shown: () => JSX.Element;
}

export const items: Readonly<Record<string, Item>> = {
  preview: { title: "Preview", kind: "block", Shown: Preview },
  "preview-02": { title: "Preview 02", kind: "block", Shown: Preview02 },
  "preview-03": { title: "Preview 03", kind: "block", Shown: Preview03 },
};

export const isKnown = (name: string): boolean => Object.hasOwn(items, name);
