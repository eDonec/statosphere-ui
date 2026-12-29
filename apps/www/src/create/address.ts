import { codeOf, DEFAULT_DESIGN, type Design, readDesign } from "./design";

export interface Project {
  item: string;
  monorepo: boolean;
  rtl: boolean;
  pointer: boolean;
}

export interface State extends Project {
  design: Design;
}

export const DEFAULT_ITEM = "preview-02";
export const DEFAULT_CODE = codeOf(DEFAULT_DESIGN);

export function readState(search: string): State {
  const params = new URLSearchParams(search);
  return {
    design: readDesign(params),
    item: params.get("item") ?? DEFAULT_ITEM,
    monorepo: params.get("template") === "site-monorepo",
    rtl: params.get("rtl") === "true",
    pointer: params.get("pointer") === "true",
  };
}

export function searchOf({ design, item, monorepo, rtl, pointer }: State): string {
  const code = codeOf(design);
  const params = new URLSearchParams();
  if (code !== DEFAULT_CODE) params.set("preset", code);
  if (item !== DEFAULT_ITEM) params.set("item", item);
  if (monorepo) params.set("template", "site-monorepo");
  if (rtl) params.set("rtl", "true");
  if (pointer) params.set("pointer", "true");
  const search = params.toString();
  return search && `?${search}`;
}
