import { Translation } from "../lib/language";
import { Calendar } from "@statosphere/ui/calendar";

const locales = { en: "en-US", ar: "ar-SA", he: "he" };

export default function CalendarRtl() {
  const { language, dir } = $use(Translation);

  return (
    <Calendar
      mode="single"
      selected="today"
      class="rounded-lg border [--cell-size:--spacing(9)]"
      captionLayout="dropdown"
      dir={dir}
      locale={locales[language]}
    />
  );
}
