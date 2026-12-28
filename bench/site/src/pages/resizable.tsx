import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@statosphere/ui/resizable";

export default function Page() {
  return (
    <ResizablePanelGroup orientation="horizontal">
      <ResizablePanel defaultSize="50%">One</ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="50%">Two</ResizablePanel>
    </ResizablePanelGroup>
  );
}
