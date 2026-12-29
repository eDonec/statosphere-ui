import { Calendar } from "@statosphere/ui/calendar";

export default () => (
  <div class="font-(family-name:--font-ar)">
    <Calendar mode="single" calendar="persian" numerals="arabext" locale="fa-IR" dir="rtl" defaultMonth="2025-06-12" selected="2025-06-12" class="rounded-lg border p-3 [--cell-size:--spacing(8)]" />
  </div>
);
