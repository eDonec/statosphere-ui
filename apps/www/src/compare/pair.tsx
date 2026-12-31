const Line = ({ label, value, share, strong }: { label: string; value: string; share?: number; strong?: boolean }) => (
  <span class="flex items-center gap-2">
    <span class="sr-only">{label}: </span>
    {share === undefined ? null : (
      <span aria-hidden="true" class="hidden h-2 flex-1 md:block">
        <span class={["block h-full rounded-full", strong ? "bg-primary" : "bg-muted-foreground/35"]} style={`width:${(share * 100).toFixed(2)}%`} />
      </span>
    )}
    <span class={["whitespace-nowrap tabular-nums", share === undefined ? "" : "md:w-16 md:text-end", strong ? "font-medium" : "text-muted-foreground"]}>{value}</span>
  </span>
);

export const Pair = ({ ours, theirs, format, scale }: { ours: number; theirs: number; format: (value: number) => string; scale?: number }) => (
  <span class="flex flex-col gap-1">
    <Line label="StatoSphere UI" value={format(ours)} share={scale ? ours / scale : undefined} strong />
    <Line label="shadcn/ui" value={format(theirs)} share={scale ? theirs / scale : undefined} />
  </span>
);
