import { Slot } from "@statosphere/ui/slot";
import { ScrollArea, type ScrollAreaProps, ScrollBar } from "@statosphere/ui/scroll-area";

const size = "width:200px;height:200px";
const Content = ({ width = 1000, height = 1000 }: { width?: number; height?: number }) => <div data-testid="content" style={`width:${width}px;height:${height}px`} />;
const Area = ({ children, ...props }: ScrollAreaProps) => (
  <ScrollArea data-testid="root" style={size} {...props}>
    {children}
  </ScrollArea>
);

export const Both = () => (
  <Area>
    <Content />
    <ScrollBar orientation="horizontal" />
  </Area>
);

export const Vertical = () => (
  <Area>
    <Content width={200} />
  </Area>
);

export const Rtl = () => (
  <Area dir="rtl">
    <Content height={200} />
    <ScrollBar orientation="horizontal" />
  </Area>
);

export const Padding = () => (
  <Area class="*:data-[slot=scroll-area-scrollbar]:py-2">
    <Content />
    <ScrollBar orientation="horizontal" style="padding-inline:8px" />
  </Area>
);

export const Margin = () => (
  <Area class="*:data-[slot=scroll-area-scrollbar]:mx-[11px]">
    <Content />
    <ScrollBar orientation="horizontal" style="margin-block:11px" />
  </Area>
);

export const ThumbMargin = () => (
  <Area class="**:data-[slot=scroll-area-thumb]:data-horizontal:mx-2 **:data-[slot=scroll-area-thumb]:data-vertical:my-2">
    <Content />
    <ScrollBar orientation="horizontal" />
  </Area>
);

export const Kept = () => (
  <Area>
    <Content width={100} height={100} />
    <ScrollBar orientation="horizontal" keepMounted />
  </Area>
);

export const Edges = () => (
  <Area overflowEdgeThreshold={{ xStart: 20, yStart: 5 }}>
    <Content />
    <ScrollBar orientation="horizontal" />
  </Area>
);

export const EveryEdge = () => (
  <Area overflowEdgeThreshold={20}>
    <Content />
    <ScrollBar orientation="horizontal" />
  </Area>
);

export function Hidden() {
  let shown = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (shown = true)}>
        Show
      </button>
      <div hidden={!shown}>
        <Area>
          <Content />
        </Area>
      </div>
    </div>
  );
}

export function Late() {
  let shown = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (shown = true)}>
        Show
      </button>
      <ScrollArea data-testid="root" style={size} class="*:data-[slot=scroll-area-scrollbar]:w-[11px]">
        {shown && <Content />}
        <ScrollBar orientation="horizontal" style="height:13px" />
      </ScrollArea>
    </div>
  );
}

export const Nested = () => (
  <Area>
    <div style="height:1000px;padding:20px">
      <ScrollArea data-testid="inner" style="width:100px;height:100px">
        <div style="height:400px" />
      </ScrollArea>
    </div>
  </Area>
);

export const Forwarded = () => (
  <ScrollArea data-testid="root" lang="fr" style="width:200px;height:200px;color:rgb(0, 128, 0)" class="author">
    <Content />
    <ScrollBar orientation="horizontal" data-testid="bar" lang="fr" style="color:rgb(0, 128, 0)" class="author" />
  </ScrollArea>
);

export const RenderFunction = () => (
  <ScrollArea data-testid="root" lang="fr" class="author" style={size} render={(props) => <section data-custom {...props} />}>
    <Content />
    <ScrollBar orientation="horizontal" data-testid="bar" lang="fr" class="author" render={(props) => <section data-custom {...props} />} />
  </ScrollArea>
);

function Box({ class: look }: { class?: string }) {
  const slot = $use(Slot);
  return (
    <section data-custom {...slot?.attributes} class={[slot?.attributes.class, look]}>
      <Slot.Provider value={null}>{slot?.children}</Slot.Provider>
    </section>
  );
}

export const RenderElement = () => (
  <ScrollArea data-testid="root" lang="fr" class="author" style={size} render={<Box class="box" />}>
    <Content />
    <ScrollBar orientation="horizontal" data-testid="bar" lang="fr" class="author" render={<Box class="box" />} />
  </ScrollArea>
);
