import { Translation } from "../lib/language";
import { Progress, ProgressLabel, ProgressValue } from "@statosphere/ui/progress";

const translations = {
  en: {
    label: "Upload progress",
  },
  ar: {
    label: "تقدم الرفع",
  },
  he: {
    label: "התקדמות העלאה",
  },
};

function toArabicNumerals(num: number): string {
  const arabicNumerals = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return num
    .toString()
    .split("")
    .map((digit) => arabicNumerals[parseInt(digit, 10)])
    .join("");
}

export default function ProgressRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  const formatNumber = (num: number): string => {
    if (language === "ar") {
      return toArabicNumerals(num);
    }
    return num.toString();
  };

  return (
    <Progress value={56} class="w-full max-w-sm" dir={dir}>
      <ProgressLabel>{t.label}</ProgressLabel>
      <ProgressValue>{(value) => <span class="ms-auto">{formatNumber(parseFloat(value ?? "0"))}%</span>}</ProgressValue>
    </Progress>
  );
}
