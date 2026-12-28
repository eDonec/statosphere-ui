import { Calendar } from "@statosphere/ui/calendar";

export default function Page() {
  return (
    <main>
      <Calendar mode="single" selected="today" captionLayout="dropdown" showWeekNumber animate onMonthChange={(month) => console.log(month)} />
      <Calendar mode="range" numberOfMonths={2} disabled={{ before: "today" }} />
    </main>
  );
}
