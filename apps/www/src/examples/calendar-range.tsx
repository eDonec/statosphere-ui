import { Calendar } from "@statosphere/ui/calendar";

export default () => (
  <Calendar mode="range" defaultMonth="XXXX-01-12" selected={{ from: "XXXX-01-12", to: "XXXX-02-11" }} numberOfMonths={2} class="rounded-lg border" />
);
