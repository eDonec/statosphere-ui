import { ArrowUpRightIcon, FolderIcon } from "@statosphere/ui/icons/lucide";

import { Button, buttonVariants } from "@statosphere/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@statosphere/ui/empty";

export default function EmptyInCard() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderIcon />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>
          You haven&apos;t created any projects yet. Get started by creating your first project.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div class="flex gap-2">
          <a href="#" class={buttonVariants()}>
            Create project
          </a>
          <Button variant="outline">Import project</Button>
        </div>
        <a href="#" class={buttonVariants({ variant: "link", class: "text-muted-foreground" })}>
          Learn more <ArrowUpRightIcon />
        </a>
      </EmptyContent>
    </Empty>
  );
}
