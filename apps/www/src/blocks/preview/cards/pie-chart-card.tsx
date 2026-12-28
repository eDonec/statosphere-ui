import { Badge } from "@statosphere/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card"
import { Progress } from "@statosphere/ui/progress"

const visitors = [
  { browser: "Chrome", count: 275 },
  { browser: "Safari", count: 200 },
  { browser: "Firefox", count: 287 },
  { browser: "Edge", count: 173 },
]

export function PieChartCard() {
  const total = visitors.reduce((sum, { count }) => sum + count, 0)
  const top = visitors.reduce((max, item) =>
    item.count > max.count ? item : max
  )
  const share = Math.round((top.count / total) * 100)

  return (
    <Card>
      <CardHeader class="pb-0">
        <CardTitle>Browser Share</CardTitle>
        <CardDescription>January - June 2026</CardDescription>
        <CardAction>
          <Badge variant="outline">{top.browser}</Badge>
        </CardAction>
      </CardHeader>
      <CardContent class="pt-0">
        <div data-later="chart" class="mx-auto aspect-square max-h-[190px]" />
      </CardContent>
      <CardFooter class="flex-col items-stretch gap-2">
        <div class="flex items-center text-xs">
          <span class="font-medium">{top.browser}</span>
          <span class="ms-auto text-muted-foreground tabular-nums">
            {share}%
          </span>
        </div>
        <Progress
          value={share}
          class="**:data-[slot=progress-indicator]:bg-chart-3"
        />
      </CardFooter>
    </Card>
  )
}
