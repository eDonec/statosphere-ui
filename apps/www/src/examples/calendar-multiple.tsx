import { Calendar } from "@statosphere/ui/calendar";
import { Card, CardContent } from "@statosphere/ui/card";

export default () => (
  <Card class="mx-auto w-fit p-0">
    <CardContent class="p-0">
      <Calendar mode="multiple" />
    </CardContent>
  </Card>
);
