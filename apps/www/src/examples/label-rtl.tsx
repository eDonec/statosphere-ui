import { Translation } from "../lib/language";
import { Checkbox } from "@statosphere/ui/checkbox";
import { Label } from "@statosphere/ui/label";

const translations = {
  en: {
    label: "Accept terms and conditions",
  },
  ar: {
    label: "قبول الشروط والأحكام",
  },
  he: {
    label: "קבל תנאים והגבלות",
  },
};

export default function LabelRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <div class="flex gap-2" dir={dir}>
      <Checkbox id="terms-rtl" dir={dir} />
      <Label for="terms-rtl" dir={dir}>
        {t.label}
      </Label>
    </div>
  );
}
