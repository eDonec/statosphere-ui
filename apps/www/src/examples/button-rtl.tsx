import { ArrowRightIcon, PlusIcon } from "@statosphere/ui/icons/lucide";
import { Button } from "@statosphere/ui/button";
import { Spinner } from "@statosphere/ui/spinner";
import { Translation } from "../lib/language";

const texts = {
  en: {
    button: "Button",
    submit: "Submit",
    delete: "Delete",
    loading: "Loading",
  },
  ar: {
    button: "زر",
    submit: "إرسال",
    delete: "حذف",
    loading: "جاري التحميل",
  },
  he: {
    button: "כפתור",
    submit: "שלח",
    delete: "מחק",
    loading: "טוען",
  },
};

export default function ButtonRtl() {
  const { language, dir } = $use(Translation);
  const t = texts[language];

  return (
    <div class="flex flex-wrap items-center gap-2 md:flex-row" dir={dir}>
      <Button variant="outline">{t.button}</Button>
      <Button variant="destructive">{t.delete}</Button>
      <Button variant="outline">
        {t.submit}{" "}
        <ArrowRightIcon class="rtl:rotate-180" data-icon="inline-end" />
      </Button>
      <Button variant="outline" size="icon" aria-label="Add">
        <PlusIcon />
      </Button>
      <Button variant="secondary" disabled>
        <Spinner data-icon="inline-start" /> {t.loading}
      </Button>
    </div>
  );
}
