import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card"
import { Progress } from "@statosphere/ui/progress"
import { Separator } from "@statosphere/ui/separator"

export function PowerUsage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Power Usage</CardTitle>
        <CardDescription>Whole Home</CardDescription>
      </CardHeader>
      <CardContent class="flex flex-col gap-4">
        <div data-later="chart" class="aspect-video h-[140px] w-full" />
        <Separator />
        <div class="grid grid-cols-2 gap-4">
          <div class="flex flex-col gap-0.5">
            <span class="text-sm text-muted-foreground">
              Currently Using
            </span>
            <span class="text-lg font-semibold tabular-nums">3.4 kW</span>
          </div>
          <div class="flex flex-col gap-0.5">
            <span class="text-sm text-muted-foreground">Solar Gen</span>
            <span class="text-lg font-semibold text-chart-1 tabular-nums">
              +1.2 kW
            </span>
          </div>
        </div>
      </CardContent>
      <CardFooter class="flex-col items-start gap-1">
        <span class="text-sm text-muted-foreground">Battery Level</span>
        <div class="flex w-full items-center gap-2">
          <Progress value={85} class="flex-1" />
          <span class="text-sm font-medium tabular-nums">85%</span>
        </div>
      </CardFooter>
    </Card>
  )
}
