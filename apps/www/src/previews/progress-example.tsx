
import {
  Example,
  ExampleWrapper,
} from "./example";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@statosphere/ui/item";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@statosphere/ui/progress";
import { Slider } from "@statosphere/ui/slider";
import { Icon } from "@statosphere/ui/icons";

export default function ProgressExample() {
  return (
    <ExampleWrapper>
      <ProgressValues />
      <ProgressWithLabel />
      <ProgressControlled />
      <FileUploadList />
    </ExampleWrapper>
  );
}

function ProgressValues() {
  return (
    <Example title="Progress Bar">
      <div class="flex w-full flex-col gap-4">
        <Progress value={0} />
        <Progress value={25} class="w-full" />
        <Progress value={50} />
        <Progress value={75} />
        <Progress value={100} />
      </div>
    </Example>
  );
}

function ProgressWithLabel() {
  return (
    <Example title="With Label">
      <Progress value={56}>
        <ProgressLabel>Upload progress</ProgressLabel>
        <ProgressValue />
      </Progress>
    </Example>
  );
}

function ProgressControlled() {
  let value = $state(50);

  return (
    <Example title="Controlled">
      <div class="flex w-full flex-col gap-4">
        <Progress value={value} class="w-full" />
        <Slider
          value={value}
          onValueChange={(next) => (value = next as number)}
          min={0}
          max={100}
          step={1}
        />
      </div>
    </Example>
  );
}

function FileUploadList() {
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

  return (
    <Example title="File Upload List">
      <ItemGroup>
        {files.map((file) => (
          <Item size="xs" class="px-0">
            <ItemMedia variant="icon">
              <Icon
                lucide="FileIcon"
                tabler="IconFile"
                hugeicons="FileIcon"
                phosphor="FileIcon"
                remixicon="RiFileLine"
                class="size-5"
              />
            </ItemMedia>
            <ItemContent class="inline-block truncate">
              <ItemTitle class="inline">{file.name}</ItemTitle>
            </ItemContent>
            <ItemContent>
              <Progress value={file.progress} class="w-32" />
            </ItemContent>
            <ItemActions class="w-16 justify-end">
              <span class="text-sm text-muted-foreground">
                {file.timeRemaining}
              </span>
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </Example>
  );
}
