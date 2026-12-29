import * as lucide from "./lucide";
import * as tabler from "./tabler";
import * as hugeicons from "./hugeicons";
import * as phosphor from "./phosphor";
import * as remixicon from "./remixicon";
import { cn } from "../lib/cn";
import { IconLibrary } from "../lib/icon-library";

const libraries = { lucide, tabler, hugeicons, phosphor, remixicon };

type Names = { [Library in keyof typeof libraries]?: keyof (typeof libraries)[Library] };

export function Icon({ lucide: a, tabler: b, hugeicons: c, phosphor: d, remixicon: e, ...props }: Names & JSX.IntrinsicElements["svg"]) {
  const library = $use(IconLibrary);
  const names: Names = { lucide: a, tabler: b, hugeicons: c, phosphor: d, remixicon: e };
  const find = (from: keyof Names) => (libraries[from] as Record<string, (props: JSX.IntrinsicElements["svg"]) => JSX.Element>)[names[from] ?? ""];
  if (library === "every") {
    const paint = cn(props.class as Parameters<typeof cn>[0]).match(/\S*(?:fill|stroke)-\S+/g)?.join(" ") ?? "";
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden={props["aria-label"] || props.role ? undefined : "true"} {...props}>
        {(Object.keys(libraries) as (keyof Names)[]).map((from) => {
          const One = find(from);
          return One ? <One class={`size-full! icons-${from} ${paint}`} /> : null;
        })}
      </svg>
    );
  }
  const Tag = find(library);
  return Tag ? <Tag {...props} /> : null;
}
