import { groupApi, type Layout, loadLayout, panelApi, type PanelSize, saveLayout } from "@statosphere/ui/lib/resizable";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@statosphere/ui/resizable";
import type { Children } from "statosphere";
import { record } from "../record";

type GroupOptions = { orientation?: "horizontal" | "vertical"; disabled?: boolean; disableCursor?: boolean };
type PanelOptions = { id: string; defaultSize?: number | string; minSize?: number | string; maxSize?: number | string; collapsible?: boolean; collapsedSize?: number | string };

function Pane({ id, ...options }: PanelOptions) {
  let size = $state<PanelSize>({ asPercentage: 0, inPixels: 0 });
  return (
    <ResizablePanel
      {...options}
      id={id}
      onResize={(next, name) => {
        size = next;
        record("resize", name, next);
      }}
    >
      <div class="flex h-full w-full flex-col items-center justify-center p-1">
        id: {id}
        <div>{Math.round(size.asPercentage)}%</div>
        <div>{Math.round(size.inPixels)}px</div>
      </div>
    </ResizablePanel>
  );
}

const Bar = (props: { id?: string }) => <ResizableHandle {...props} class="min-h-2 min-w-2" />;

const Frame = ({ children, ...options }: GroupOptions & { children: Children }) => (
  <div class="-m-10 p-2">
    <ResizablePanelGroup {...options} class="min-h-[250px] min-w-full gap-2" onLayoutChange={(layout) => record("layout", layout)}>
      {children}
    </ResizablePanelGroup>
  </div>
);

const Two = ({ left, right = { id: "right", minSize: 50 }, bar = true, ...group }: GroupOptions & { left: PanelOptions; right?: PanelOptions; bar?: boolean }) => (
  <Frame {...group}>
    <Pane {...left} />
    {bar && <Bar />}
    <Pane {...right} />
  </Frame>
);

export const Percent = () => <Two left={{ id: "left", defaultSize: "30%", minSize: 50 }} />;
export const Pixels = () => <Two left={{ id: "left", defaultSize: 200, minSize: 50 }} />;
export const Rems = () => <Two left={{ id: "left", defaultSize: "10rem", minSize: 50 }} />;
export const Viewport = () => <Two left={{ id: "left", defaultSize: "25vw", minSize: 50 }} />;
export const Arrows = () => <Two left={{ id: "left", defaultSize: "30%", minSize: "5%" }} right={{ id: "right", minSize: "5%" }} />;
export const ArrowsVertical = () => <Two orientation="vertical" left={{ id: "top", defaultSize: "30%", minSize: "5%" }} right={{ id: "bottom", minSize: "5%" }} />;
export const Collapsible = () => <Two left={{ id: "left", collapsible: true, collapsedSize: "5%", minSize: "20%" }} right={{ id: "right", minSize: "20%" }} />;
export const Fixed = () => <Two left={{ id: "left", minSize: "20%" }} right={{ id: "right", minSize: "20%" }} />;
export const CollapsibleRight = () => <Two left={{ id: "left", minSize: "20%" }} right={{ id: "right", collapsible: true, collapsedSize: "5%", minSize: "20%" }} />;
export const Disabled = () => <Two disabled left={{ id: "left", defaultSize: "30%", minSize: "5%" }} right={{ id: "right", minSize: "5%" }} />;
export const NoCursor = () => <Two disableCursor left={{ id: "left" }} right={{ id: "right" }} />;
export const Boundary = () => <Two bar={false} left={{ id: "left", defaultSize: "30%", minSize: 50 }} />;
export const Constrained = () => <Two left={{ id: "left", defaultSize: "30%", minSize: 250 }} />;

export const Three = () => (
  <Frame>
    <Pane id="left" minSize={50} />
    <Bar />
    <Pane id="center" minSize={50} />
    <Bar />
    <Pane id="right" minSize={50} />
  </Frame>
);

export const Cycle = () => (
  <Frame>
    <Pane id="a" />
    <Bar id="separator-left" />
    <Pane id="b" />
    <Bar id="separator-center" />
    <Pane id="c" />
    <Bar id="separator-right" />
    <Pane id="d" />
  </Frame>
);

export function Changing() {
  let more = $state(false);
  let off = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (more = !more)}>
        More
      </button>
      <button type="button" onClick={() => (off = !off)}>
        Disable
      </button>
      <ResizablePanelGroup class="min-h-40" disabled={off} onLayoutChange={(layout) => record("layout", layout)}>
        <ResizablePanel id="a">a</ResizablePanel>
        <ResizablePanel id="b">b</ResizablePanel>
        {more && <ResizablePanel id="c">c</ResizablePanel>}
        {more && <ResizablePanel id="d">d</ResizablePanel>}
      </ResizablePanelGroup>
    </div>
  );
}

export const TooManySeparators = () => (
  <ResizablePanelGroup>
    <ResizablePanel>a</ResizablePanel>
    <ResizableHandle />
  </ResizablePanelGroup>
);

export const SharedId = () => (
  <ResizablePanelGroup>
    <ResizablePanel id="foo">a</ResizablePanel>
    <ResizableHandle id="foo" />
    <ResizablePanel id="bar">b</ResizablePanel>
  </ResizablePanelGroup>
);

export const DuplicatePanels = () => (
  <ResizablePanelGroup>
    <ResizablePanel id="foo">a</ResizablePanel>
    <ResizablePanel id="foo">b</ResizablePanel>
  </ResizablePanelGroup>
);

export const DuplicateSeparators = () => (
  <ResizablePanelGroup>
    <ResizablePanel id="left">a</ResizablePanel>
    <ResizableHandle id="foo" />
    <ResizablePanel id="center">b</ResizablePanel>
    <ResizableHandle id="foo" />
    <ResizablePanel id="right">c</ResizablePanel>
  </ResizablePanelGroup>
);

const loud = "display:block;flex-direction:column;flex-wrap:wrap";
const boxy = "min-height:100px;max-height:100px;height:100px;min-width:100px;max-width:100px;width:100px;border:100px solid black;padding:100px;margin:100px";

export const Attributes = () => (
  <ResizablePanelGroup id="group" data-foo="abc" data-bar="123" style={loud}>
    <ResizablePanel id="left-panel" data-foo="abc" data-bar="123" style={boxy}>
      a
    </ResizablePanel>
    <ResizableHandle id="separator" data-foo="abc" data-bar="123" />
    <ResizablePanel>b</ResizablePanel>
    <ResizableHandle id="right-separator" />
    <ResizablePanel>c</ResizablePanel>
  </ResizablePanelGroup>
);

export function Imperative() {
  let shown = $state("");
  return (
    <div>
      <button type="button" onClick={() => panelApi("a").collapse()}>
        Collapse
      </button>
      <button type="button" onClick={() => panelApi("a").expand()}>
        Expand
      </button>
      <button type="button" onClick={() => panelApi("a").resize("35%")}>
        Resize
      </button>
      <button type="button" onClick={() => groupApi("group").setLayout({ a: 60, b: 40 })}>
        Set
      </button>
      <button type="button" onClick={() => (shown = JSON.stringify(groupApi("group").getLayout()))}>
        Get
      </button>
      <output>{shown}</output>
      <ResizablePanelGroup id="group" class="min-h-40">
        <ResizablePanel id="a" collapsible minSize="20%">
          a
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel id="b">b</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

const saved: Layout = { a: 20, b: 80 };

export const DefaultLayout = () => (
  <ResizablePanelGroup defaultLayout={saved} class="min-h-40">
    <ResizablePanel id="a">a</ResizablePanel>
    <ResizableHandle />
    <ResizablePanel id="b">b</ResizablePanel>
  </ResizablePanelGroup>
);

export const Saved = () => (
  <ResizablePanelGroup class="min-h-40" onDefaultLayout={() => loadLayout("test", localStorage)} onLayoutChange={(layout) => saveLayout("test", layout, localStorage)}>
    <ResizablePanel id="a">a</ResizablePanel>
    <ResizableHandle />
    <ResizablePanel id="b">b</ResizablePanel>
  </ResizablePanelGroup>
);

export const Nested = () => (
  <ResizablePanelGroup class="min-h-60" onLayoutChange={(layout) => record("outer", layout)}>
    <ResizablePanel id="left">left</ResizablePanel>
    <ResizableHandle />
    <ResizablePanel id="right">
      <ResizablePanelGroup orientation="vertical" class="min-h-60" onLayoutChange={(layout) => record("inner", layout)}>
        <ResizablePanel id="top">top</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel id="bottom">bottom</ResizablePanel>
      </ResizablePanelGroup>
    </ResizablePanel>
  </ResizablePanelGroup>
);

export const Rtl = () => (
  <ResizablePanelGroup dir="rtl" class="min-h-40" onLayoutChange={(layout) => record("layout", layout)}>
    <ResizablePanel id="first" defaultSize="25%">
      first
    </ResizablePanel>
    <ResizableHandle />
    <ResizablePanel id="second" defaultSize="75%">
      second
    </ResizablePanel>
  </ResizablePanelGroup>
);
