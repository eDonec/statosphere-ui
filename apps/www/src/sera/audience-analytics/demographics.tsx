import { MoveRightIcon } from "@statosphere/ui/icons/lucide"

import type { Props } from "@statosphere/ui/lib/props"
import { Button } from "@statosphere/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@statosphere/ui/progress"

const DEMOGRAPHIC_DATA = [
  { age: "18 - 24", percentage: 22 },
  { age: "25 - 34", percentage: 64 },
  { age: "35 - 44", percentage: 12 },
  { age: "45+", percentage: 5 },
]

export function Demographics({ ...props }: Props<"div">) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle class="text-2xl">Demographics</CardTitle>
        <CardDescription>Reader Profile</CardDescription>
      </CardHeader>
      <CardContent class="grid gap-10 md:grid-cols-2">
        {DEMOGRAPHIC_DATA.map((item) => (
          <Progress
            key={item.age}
            value={item.percentage}
            aria-label={item.age}
          >
            <ProgressLabel>{item.age}</ProgressLabel>
            <ProgressValue>
              {(formattedValue) => `${formattedValue}`}
            </ProgressValue>
          </Progress>
        ))}
      </CardContent>
      <CardFooter>
        <Button variant="link" class="w-full">
          View all source <MoveRightIcon data-icon="inline-end" />
        </Button>
      </CardFooter>
    </Card>
  )
}
