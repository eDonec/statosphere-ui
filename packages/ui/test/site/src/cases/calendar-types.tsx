import type { CalendarDate, DateRange } from "@statosphere/ui/lib/dates";
import { Calendar } from "@statosphere/ui/calendar";
import { record } from "../record";

export const Types = () => (
  <main>
    <Calendar />
    <Calendar mode="single" />
    <Calendar mode="single" selected={undefined} onSelect={(date: CalendarDate | null) => record("select", date)} />
    <Calendar mode="single" selected="2024-01-01" onSelect={(date: CalendarDate | null) => record("select", date)} />
    {/* @ts-expect-error `selected` is missing */}
    <Calendar mode="single" required onSelect={(date: CalendarDate) => record("select", date)} />
    <Calendar mode="single" required selected={undefined} />
    <Calendar mode="multiple" required selected={undefined} onSelect={(selected: CalendarDate[]) => record("select", selected)} />
    <Calendar mode="range" required selected={undefined} onSelect={(selected: DateRange) => record("select", selected)} />
    {/* @ts-expect-error `selected` can be null too */}
    <Calendar mode="multiple" required={false} selected={undefined} onSelect={(selected: CalendarDate[]) => record("select", selected)} />
    {/* @ts-expect-error `selected` is one date and not a list */}
    <Calendar mode="multiple" selected="2024-01-01" />
    <Calendar mode="multiple" onSelect={(dates: CalendarDate[] | null) => record("select", dates)} />
    <Calendar mode="multiple" required selected={[]} onSelect={(dates: CalendarDate[]) => record("select", dates)} />
    <Calendar mode="single" selected="2024-01-01" />
    <Calendar modifiers={{ selected: "2024-01-01" }} />
  </main>
);
