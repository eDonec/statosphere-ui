import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "@statosphere/ui/charts";

const days = Array.from({ length: 91 }, (_, at) => new Date(Date.UTC(2024, 3, 1 + at)));
const written = (options: Intl.DateTimeFormatOptions) => days.map((day) => day.toLocaleDateString("en-US", { timeZone: "UTC", ...options }));
const months = "January February March April May June July August September October November December".split(" ");

const LISTS: Record<string, readonly string[]> = {
  months,
  "short months": months.map((month) => month.slice(0, 3)),
  "months that end narrow": ["September", "November", "December", "January", "February", "April", "Firefox", "illicit"],
  browsers: ["Chrome", "Safari", "Firefox", "Edge", "Other"],
  days: written({ month: "short", day: "numeric" }),
  dates: written({ month: "short", day: "numeric", year: "numeric" }),
  "numeric dates": days.map((day) => day.toISOString().slice(0, 10)),
  narrow: Array.from({ length: 24 }, () => "illicit"),
  wide: Array.from({ length: 24 }, () => "WWW"),
  mixed: ["Milliseconds", "illicit", "WWW", "10:30 AM", "$1,111", "45%", "Q1 2024", "fill", "Mmmm", "April"],
  arabic: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
};

export const Labels = () => (
  <main>
    {Object.entries(LISTS).map(([id, labels]) => (
      <div data-testid={id} class="mb-4 h-40 w-full text-xs">
        <AreaChart data={labels.map((label, at) => ({ label, v: 100 + at }))} margin={{ left: 12, right: 12 }}>
          <CartesianGrid />
          <XAxis dataKey="label" tickLine={false} axisLine={false} />
          <Area dataKey="v" />
        </AreaChart>
      </div>
    ))}
    <div data-testid="both ends" class="mb-4 h-40 w-full text-xs">
      <BarChart data={LISTS.dates!.map((label, at) => ({ label, v: 100 + at }))}>
        <XAxis dataKey="label" interval="preserveStartEnd" />
        <Bar dataKey="v" />
      </BarChart>
    </div>
    <div data-testid="amounts" class="mb-4 h-40 w-full text-xs">
      <BarChart layout="vertical" data={[{ label: "a", v: 987654 }]}>
        <CartesianGrid />
        <XAxis type="number" tickCount={12} tickFormatter={(value) => `${value.toLocaleString("en-US")} kWh`} />
        <YAxis type="category" dataKey="label" />
        <Bar dataKey="v" />
      </BarChart>
    </div>
  </main>
);
