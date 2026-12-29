declare module "docs:content" {
  export const pages: readonly import("./model").Page[];
  export const groups: readonly import("./model").NavGroup[];
}

declare module "docs:examples" {
  export const examples: Readonly<Record<string, () => JSX.Element | Promise<JSX.Element>>>;
}
