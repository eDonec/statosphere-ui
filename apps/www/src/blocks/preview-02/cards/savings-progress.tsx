import { Card, CardContent, CardFooter } from "@statosphere/ui/card"
import { Progress } from "@statosphere/ui/progress"
import { Separator } from "@statosphere/ui/separator"

export function SavingsProgress() {
  return (
    <Card>
      <CardContent class="flex flex-col gap-2">
        <span class="text-2xl font-bold tabular-nums">$24,000</span>
        <Progress value={80} aria-label="Saved" />
        <span class="text-xs text-muted-foreground">80% of $30,000</span>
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
