import { ArrowDown, ArrowRight, ArrowUp, CheckCircle, Circle, CircleOff, HelpCircle, Timer } from "@statosphere/ui/icons/lucide";

export const labels = { bug: "Bug", feature: "Feature", documentation: "Documentation" };

export const statuses = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "Todo" },
  { value: "in progress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

export const priorities = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

const look = "size-4 text-muted-foreground";

export const Mark = ({ value }: { value: string }) => (
  <span class="contents">
    {value === "backlog" ? <HelpCircle class={look} /> : null}
    {value === "todo" ? <Circle class={look} /> : null}
    {value === "in progress" ? <Timer class={look} /> : null}
    {value === "done" ? <CheckCircle class={look} /> : null}
    {value === "canceled" ? <CircleOff class={look} /> : null}
    {value === "low" ? <ArrowDown class={look} /> : null}
    {value === "medium" ? <ArrowRight class={look} /> : null}
    {value === "high" ? <ArrowUp class={look} /> : null}
  </span>
);
