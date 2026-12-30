import { Translation } from "../lib/language";
import { NativeSelect, NativeSelectOption } from "@statosphere/ui/native-select";

const translations = {
  en: {
    placeholder: "Select status",
    todo: "Todo",
    inProgress: "In Progress",
    done: "Done",
    cancelled: "Cancelled",
  },
  ar: {
    placeholder: "اختر الحالة",
    todo: "مهام",
    inProgress: "قيد التنفيذ",
    done: "منجز",
    cancelled: "ملغي",
  },
};

export default function NativeSelectRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <NativeSelect dir={dir}>
      <NativeSelectOption value="">{t.placeholder}</NativeSelectOption>
      <NativeSelectOption value="todo">{t.todo}</NativeSelectOption>
      <NativeSelectOption value="in-progress">{t.inProgress}</NativeSelectOption>
      <NativeSelectOption value="done">{t.done}</NativeSelectOption>
      <NativeSelectOption value="cancelled">{t.cancelled}</NativeSelectOption>
    </NativeSelect>
  );
}
