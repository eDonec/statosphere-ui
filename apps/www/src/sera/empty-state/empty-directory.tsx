import { FileTextIcon, PlusIcon } from "@statosphere/ui/icons/lucide"

import { Badge } from "@statosphere/ui/badge"
import { Button } from "@statosphere/ui/button"
import { Card, CardContent } from "@statosphere/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@statosphere/ui/empty"
import { Separator } from "@statosphere/ui/separator"

type Stage = {
  id: string
  label: string
  description: string
  dotClassName: string
}

const STAGES: Stage[] = [
  {
    id: "drafting",
    label: "Drafting",
    description:
      "Start the writing process. Articles here are works in progress, visible only to editors and authors.",
    dotClassName: "bg-amber-600",
  },
  {
    id: "in-revision",
    label: "In Revision",
    description:
      "Content undergoing editorial review. Track changes and word counts as pieces take shape.",
    dotClassName: "bg-orange-700",
  },
  {
    id: "final-edit",
    label: "Final Edit",
    description:
      "The final polish before publication. Ensure all styling and factual checks are complete.",
    dotClassName: "bg-foreground",
  },
]

export function EmptyDirectory() {
  return (
    <Card class="py-24">
      <CardContent class="flex flex-col items-center gap-10">
        <Empty class="min-h-96">
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              class="size-14 rounded-full bg-muted/70 text-muted-foreground"
            >
              <FileTextIcon class="size-5" />
            </EmptyMedia>
            <EmptyTitle class="font-heading text-2xl tracking-normal normal-case">
              A Blank Canvas
            </EmptyTitle>
            <EmptyDescription>
              Your editorial directory is currently empty. Start building your
              publication's next issue by drafting the first piece.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button>
              <PlusIcon data-icon="inline-start" />
              Create first article
            </Button>
          </EmptyContent>
        </Empty>
        <Separator class="max-w-2xl" />
        <div class="grid w-full max-w-2xl grid-cols-1 gap-8 sm:grid-cols-3">
          {STAGES.map((stage) => (
            <div key={stage.id} class="flex flex-col gap-2">
              <Badge>
                <span
                  aria-hidden
                  class={`size-1.5 rounded-full ${stage.dotClassName}`}
                />

                {stage.label}
              </Badge>
              <p class="text-xs leading-relaxed text-muted-foreground">
                {stage.description}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
