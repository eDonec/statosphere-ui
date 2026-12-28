import { Skeleton } from "@statosphere/ui/skeleton";

export default function SkeletonTable() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-2">
      {Array.from({ length: 5 }).map((_, index) => (
        <div class="flex gap-4" key={index}>
          <Skeleton class="h-4 flex-1" />
          <Skeleton class="h-4 w-24" />
          <Skeleton class="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}
