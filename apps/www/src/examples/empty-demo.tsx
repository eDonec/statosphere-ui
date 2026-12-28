import { IconFolderCode } from "@statosphere/ui/icons/tabler";
import { ArrowUpRightIcon } from "@statosphere/ui/icons/lucide";

import { Button, buttonVariants } from "@statosphere/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@statosphere/ui/empty";

export default function EmptyDemo() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <IconFolderCode />
        </EmptyMedia>
        <EmptyTitle>No Projects Yet</EmptyTitle>
        <EmptyDescription>
          You haven&apos;t created any projects yet. Get started by creating your first project.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent class="flex-row justify-center gap-2">
        <Button>Create Project</Button>
        <Button variant="outline">Import Project</Button>
      </EmptyContent>
      <a href="#" class={buttonVariants({ variant: "link", class: "text-muted-foreground", size: "sm" })}>
        Learn More <ArrowUpRightIcon />
      </a>
    </Empty>
  );
}
