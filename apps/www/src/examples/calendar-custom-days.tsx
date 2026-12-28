import { Calendar } from "@statosphere/ui/calendar";
import { Card, CardContent } from "@statosphere/ui/card";

export default () => (
  <Card class="mx-auto w-fit p-0">
    <CardContent class="p-0">
      <Calendar
        mode="range"
        defaultMonth="XXXX-12-08"
        selected={{ from: "XXXX-12-08", to: "XXXX-12-18" }}
        numberOfMonths={1}
        captionLayout="dropdown"
        class="[--cell-size:--spacing(10)] md:[--cell-size:--spacing(12)]"
        formatters={{ formatMonthDropdown: { month: "long" } }}
        notes={{ $120: { dayOfWeek: [0, 6] }, $100: { dayOfWeek: [1, 2, 3, 4, 5] } }}
      />
    </CardContent>
  </Card>
);
