import { Button } from "@statosphere/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card"
import { Checkbox } from "@statosphere/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@statosphere/ui/field"

const NOTIFICATIONS = [
  {
    id: "transactions",
    label: "Transaction alerts",
    description: "Deposits, withdrawals, and transfers.",
    checked: true,
  },
  {
    id: "security",
    label: "Security alerts",
    description: "Login attempts and account changes.",
    checked: true,
  },
  {
    id: "goals",
    label: "Goal milestones",
    description: "Updates at 25%, 50%, 75%, and 100%.",
    checked: false,
  },
  {
    id: "market",
    label: "Market updates",
    description: "Daily portfolio summary and price alerts.",
    checked: false,
  },
]

export function NotificationSettings() {
  let checked = $state(NOTIFICATIONS.map((n) => n.checked))
  const all = $derived(checked.every(Boolean))
  const some = $derived(checked.some(Boolean) && !all)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>
          Choose what you want to be notified about.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field orientation="horizontal">
            <Checkbox
              id="notify-all"
              checked={all}
              indeterminate={some}
              onCheckedChange={(next) => (checked = checked.map(() => next))}
            />
            <FieldContent>
              <FieldLabel for="notify-all">Select all</FieldLabel>
            </FieldContent>
          </Field>
          {NOTIFICATIONS.map((n, index) => (
            <Field orientation="horizontal">
              <Checkbox
                id={`notify-${n.id}`}
                checked={checked[index]}
                onCheckedChange={(next) => (checked = checked.with(index, next))}
              />
              <FieldContent>
                <FieldLabel for={`notify-${n.id}`}>{n.label}</FieldLabel>
                <FieldDescription>{n.description}</FieldDescription>
              </FieldContent>
            </Field>
          ))}
        </FieldGroup>
      </CardContent>
      <CardFooter>
        <Button class="w-full">Save Preferences</Button>
      </CardFooter>
    </Card>
  )
}
