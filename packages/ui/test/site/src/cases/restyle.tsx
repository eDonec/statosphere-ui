import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@statosphere/ui/resizable";
import { ScrollArea } from "@statosphere/ui/scroll-area";

const Rows = () => (
  <div>
    {Array.from({ length: 600 }, (_, at) => (
      <p>{`Row ${at}`}</p>
    ))}
  </div>
);

export const Scrolled = () => (
  <ScrollArea class="h-72 w-48">
    <Rows />
  </ScrollArea>
);
export const Panels = () => (
  <div>
    <ResizablePanelGroup orientation="horizontal" style="width: 600px; height: 200px">
      <ResizablePanel id="left" defaultSize="50%">Left</ResizablePanel>
      <ResizableHandle />
      <ResizablePanel id="right" defaultSize="50%">Right</ResizablePanel>
    </ResizablePanelGroup>
    <Rows />
  </div>
);
