import { Card } from "@statosphere/ui/card";
import { Skeleton } from "@statosphere/ui/skeleton";

const groupA = [0, 1, 2, 3, 4];
const groupB = [0, 1, 2, 3, 4]
;
function NavSkeleton({ groups }: { groups: number[][] }) {
  return (
    <div class="flex flex-col gap-1 p-2">
      {groups.map((items, gi) => (
        <div class="flex flex-col gap-1 px-2 py-1.5">
          <Skeleton class="mb-1 h-3 w-20 rounded-md" />
          {items.map((item) => (
            <div class="flex items-center gap-2 px-2 py-2">
              <Skeleton class="size-4 rounded-md" />
              <Skeleton class="h-3 w-24 rounded-md" />
            </div>
          ))}
          {gi < groups.length - 1 && (
            <Skeleton class="my-1 h-px w-full rounded-none" />
          )}
        </div>
      ))}
    </div>
  );
}

export function SidebarNav() {
  return (
    <div class="grid w-full items-start gap-4 xl:grid-cols-2 xl:gap-6">
      <Card class="w-full overflow-hidden rounded-3xl py-0">
        <NavSkeleton groups={[groupA, groupB]} />
      </Card>
      <Card class="hidden w-full overflow-hidden rounded-3xl py-0 xl:flex">
        <NavSkeleton groups={[groupA, groupB]} />
      </Card>
    </div>
  );
}
