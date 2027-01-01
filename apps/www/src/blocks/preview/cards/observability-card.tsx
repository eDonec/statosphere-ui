import { Badge } from "@statosphere/ui/badge"
import { Button } from "@statosphere/ui/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card"
import { Icon } from "@statosphere/ui/icons"

export function ObservabilityCard() {
  return (
    <Card class="relative w-full max-w-md overflow-hidden pt-0">
      <div class="absolute inset-0 z-30 aspect-video bg-primary opacity-50 mix-blend-color" />
      <img
        src="/covers/dunes.svg"
        alt="Dunes at sunset"
        title="Dunes at sunset"
        class="relative z-20 aspect-video w-full object-cover brightness-60 grayscale"
      />
      <CardHeader>
        <CardTitle>Insights Plus is replacing Monitoring</CardTitle>
        <CardDescription>
          Switch to the improved way to explore your data, with natural
          language. Monitoring will no longer be available on the Pro plan in
          November, 2025
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button>
          Create Query{" "}
          <Icon
            lucide="PlusIcon"
            tabler="IconPlus"
            hugeicons="PlusSignIcon"
            phosphor="PlusIcon"
            remixicon="RiAddLine"
            data-icon="inline-end"
          />
        </Button>
        <Badge variant="secondary" class="ms-auto">
          Warning
        </Badge>
      </CardFooter>
    </Card>
  )
}
