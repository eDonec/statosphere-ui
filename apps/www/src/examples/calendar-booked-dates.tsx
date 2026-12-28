import { Calendar } from "@statosphere/ui/calendar";
import { Card, CardContent } from "@statosphere/ui/card";

const booked = { from: "XXXX-01-12", to: "XXXX-01-26" };

export default () => (
  <Card class="mx-auto w-fit p-0">
    <CardContent class="p-0">
      <Calendar
        mode="single"
        defaultMonth="XXXX-01-06"
        selected="XXXX-01-06"
        disabled={booked}
        modifiers={{ booked }}
        modifiersClassNames={{ booked: "[&>button]:line-through opacity-100" }}
      />
    </CardContent>
  </Card>
);
