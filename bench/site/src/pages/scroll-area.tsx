import { ScrollArea, ScrollBar } from "@statosphere/ui/scroll-area";

export default function Page() {
  return (
    <ScrollArea style="width:200px;height:200px">
      <div style="width:1000px;height:1000px" />
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
