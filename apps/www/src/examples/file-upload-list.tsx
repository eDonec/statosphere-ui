import { FileIcon } from "@statosphere/ui/icons/lucide";

import { Item, ItemActions, ItemContent, ItemGroup, ItemMedia, ItemTitle } from "@statosphere/ui/item";
import { Progress } from "@statosphere/ui/progress";

const files = [
  {
    id: "1",
    name: "document.pdf",
    progress: 45,
    timeRemaining: "2m 30s",
  },
  {
    id: "2",
    name: "presentation.pptx",
    progress: 78,
    timeRemaining: "45s",
  },
  {
    id: "3",
    name: "spreadsheet.xlsx",
    progress: 12,
    timeRemaining: "5m 12s",
  },
  {
    id: "4",
    name: "image.jpg",
    progress: 100,
    timeRemaining: "Complete",
  },
];

export default function FileUploadList() {
  return (
    <ItemGroup>
      {files.map((file) => (
        <Item key={file.id} size="xs" class="px-0">
          <ItemMedia variant="icon">
            <FileIcon class="size-5" />
          </ItemMedia>
          <ItemContent class="inline-block truncate">
            <ItemTitle class="inline">{file.name}</ItemTitle>
          </ItemContent>
          <ItemContent>
            <Progress value={file.progress} class="w-32" />
          </ItemContent>
          <ItemActions class="w-16 justify-end">
            <span class="text-sm text-muted-foreground">{file.timeRemaining}</span>
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}
