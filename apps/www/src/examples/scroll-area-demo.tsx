import { ScrollArea } from "@statosphere/ui/scroll-area";
import { Separator } from "@statosphere/ui/separator";

const tags = Array.from({ length: 50 }, (_, index) => `v1.2.0-beta.${50 - index}`);

export default function ScrollAreaDemo() {
  return (
    <ScrollArea class="h-72 w-48 rounded-md border">
      <div class="p-4">
        <h4 class="mb-4 text-sm leading-none font-medium">Tags</h4>
        {tags.map((tag) => (
          <>
            <div class="text-sm">{tag}</div>
            <Separator class="my-2" />
          </>
        ))}
      </div>
    </ScrollArea>
  );
}
