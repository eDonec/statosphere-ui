export type Value = string | number | boolean | null | Value[] | { [key: string]: Value };

export interface Part {
  part: string;
  props: Record<string, Value>;
  children: Body;
}

export type Body = readonly (string | Part)[];

export interface Heading {
  id: string;
  depth: number;
  title: string;
}

export interface Meta {
  title: string;
  description: string;
  date?: string;
  origin?: string;
  links?: { doc?: string; api?: string };
}

export interface Page {
  slug: string;
  url: string;
  meta: Meta;
  body: Body;
  toc: readonly Heading[];
  markdown: string;
  text: string;
}

export interface NavPage {
  title: string;
  url: string;
  fresh: boolean;
}

export interface NavGroup {
  id: string;
  title: string;
  pages: readonly NavPage[];
}
