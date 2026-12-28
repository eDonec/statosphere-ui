import { Translation } from "../lib/language";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@statosphere/ui/resizable";

const texts = {
  en: {
    one: "One",
    two: "Two",
    three: "Three",
  },
  ar: {
    one: "واحد",
    two: "اثنان",
    three: "ثلاثة",
  },
  he: {
    one: "אחד",
    two: "שניים",
    three: "שלושה",
  },
};

export default function ResizableRtl() {
  const { language, dir } = $use(Translation);
  const t = texts[language];

  return (
    <ResizablePanelGroup
      orientation="horizontal"
      class="max-w-sm rounded-lg border"
      dir={dir}
    >
      <ResizablePanel defaultSize="50%">
        <div class="flex h-[200px] items-center justify-center p-6">
          <span class="font-semibold">{t.one}</span>
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="50%">
        <ResizablePanelGroup orientation="vertical" dir={dir}>
          <ResizablePanel defaultSize="25%">
            <div class="flex h-full items-center justify-center p-6">
              <span class="font-semibold">{t.two}</span>
            </div>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="75%">
            <div class="flex h-full items-center justify-center p-6">
              <span class="font-semibold">{t.three}</span>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
