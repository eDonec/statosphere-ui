import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from "@statosphere/ui/empty";

export default function Page() {
  return (
    <main>
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">0</EmptyMedia>
          <EmptyTitle>Nothing</EmptyTitle>
          <EmptyDescription>Add something.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>Add</EmptyContent>
      </Empty>
    </main>
  );
}
