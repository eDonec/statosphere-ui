import type { Children } from "statosphere";
import type { Props } from "./props";

export type RenderProps = { [name: `data-${string}` | `aria-${string}`]: string | number | boolean | undefined } & Pick<Props<"button">, "id" | "role" | "tabindex" | "style"> & { class?: string; children?: Children };
export type Render = JSX.Element | ((props: RenderProps) => JSX.Element);
export type PartProps = Props<"button"> & { render?: Render };
export type ButtonPartProps = PartProps & { nativeButton?: boolean };
