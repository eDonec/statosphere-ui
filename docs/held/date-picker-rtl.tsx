import { Translation } from "../lib/language";
import { Button } from "@statosphere/ui/button";
import { Calendar } from "@statosphere/ui/calendar";
import { ChevronDownIcon } from "@statosphere/ui/icons/lucide";
import { formatDate } from "@statosphere/ui/lib/dates";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";

const placeholders = { en: "Pick a date", ar: "اختر تاريخًا", he: "בחר תאריך" };
const locales = { en: "en-US", ar: "ar-SA", he: "he" };

function DatePicker({ dir, locale, placeholder }: { dir: "ltr" | "rtl"; locale: string; placeholder: string }) {
  let date = $state<string | null>(null);

  return (
    <div class="contents">
      <Popover>
        <PopoverTrigger
          render={<Button variant="outline" dir={dir} data-empty={date ? "false" : "true"} class="w-[212px] justify-between text-start font-normal data-[empty=true]:text-muted-foreground" />}
        >
          <span>{date ? formatDate(date, "long", { locale }) : placeholder}</span>
          <ChevronDownIcon data-icon="inline-end" />
        </PopoverTrigger>
        <PopoverContent class="w-auto p-0" align="start" dir={dir}>
          <Calendar mode="single" selected={date} onSelect={(to) => (date = to)} dir={dir} locale={locale} />
        </PopoverContent>
      </Popover>
    </div>
  );
}

export default function DatePickerRtl() {
  const { language, dir } = $use(Translation);
  return <DatePicker dir={dir} locale={locales[language]} placeholder={placeholders[language]} />;
}
