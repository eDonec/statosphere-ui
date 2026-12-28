import { Card, CardContent, CardFooter } from "@statosphere/ui/card"
import { Separator } from "@statosphere/ui/separator"

export function SavingsProgress() {
  return (
    <Card>
      <CardContent>
        <div data-later="chart" class="mx-auto aspect-square max-h-[220px]" />
      </CardContent>
      <CardFooter class="flex-col gap-0">
        <div class="flex w-full items-center justify-between py-3">
          <span class="text-sm text-muted-foreground">
            Projected Finish
          </span>
          <span class="text-sm font-semibold">October 2024</span>
        </div>
        <Separator />
        <div class="flex w-full items-center justify-between py-3">
          <span class="text-sm text-muted-foreground">Monthly Average</span>
          <span class="text-sm font-semibold tabular-nums">$1,250</span>
        </div>
        <Separator />
        <div class="flex w-full items-center justify-between py-3">
          <span class="text-sm text-muted-foreground">Top Contributor</span>
          <span class="text-sm font-semibold">Auto-Transfer</span>
        </div>
      </CardFooter>
    </Card>
  )
}
