import { ChevronRightIcon, FileIcon, FolderIcon } from "@statosphere/ui/icons/lucide";
import type { Branch } from "./data";
import { Viewer } from "./state";

const row =
  "flex h-8 w-full cursor-pointer items-center gap-2 overflow-hidden ps-(--indent) pe-2 text-start text-sm whitespace-nowrap ring-sidebar-ring outline-hidden hover:bg-muted-foreground/15 focus-visible:bg-muted-foreground/15 focus-visible:ring-2 focus-visible:ring-inset active:bg-muted-foreground/15 aria-[current=true]:bg-muted-foreground/15 [&_svg]:size-4 [&_svg]:shrink-0";

const steps = { file: [0, 1.3, 1.2, 1.3, 1.3, 1.3], folder: [0, 1, 1.2, 1.2, 1.2, 1.2] };
const indent = (depth: number, kind: keyof typeof steps) => ({ "--indent": `${depth * (steps[kind][depth] ?? 1.2)}rem` });

function File({ target, name, depth }: { target: string; name: string; depth: number }) {
  const viewer = $use(Viewer);
  return (
    <button type="button" aria-current={viewer.file === target ? "true" : undefined} class={row} style={indent(depth, "file")} onClick={() => (viewer.file = target)}>
      <ChevronRightIcon class="invisible" />
      <FileIcon />
      {name}
    </button>
  );
}

export const Tree = ({ branches, depth = 1 }: { branches: readonly Branch[]; depth?: number }) => (
  <ul class="flex w-full min-w-0 flex-col gap-1.5">
    {branches.map(({ name, target, children }) => (
      <li>
        {target ? (
          <File target={target} name={name} depth={depth} />
        ) : (
          <details open>
            <summary class={[row, "list-none [&::-webkit-details-marker]:hidden"]} style={indent(depth, "folder")}>
              <ChevronRightIcon class="transition-transform [[open]>summary>&]:rotate-90" />
              <FolderIcon />
              {name}
            </summary>
            <div class="pt-1.5">
              <Tree branches={children} depth={depth + 1} />
            </div>
          </details>
        )}
      </li>
    ))}
  </ul>
);
