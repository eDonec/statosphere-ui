import { Translation } from "../lib/language";
import { Item, ItemContent, ItemMedia, ItemTitle } from "@statosphere/ui/item";
import { Spinner } from "@statosphere/ui/spinner";

const translations = {
  en: {
    title: "Processing payment...",
    amount: "$100.00",
  },
  ar: {
    title: "جاري معالجة الدفع...",
    amount: "١٠٠.٠٠ دولار",
  },
  he: {
    title: "מעבד תשלום...",
    amount: "$100.00",
  },
};

export default function SpinnerRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <div class="flex w-full max-w-xs flex-col gap-4 [--radius:1rem]" dir={dir}>
      <Item variant="muted" dir={dir}>
        <ItemMedia>
          <Spinner />
        </ItemMedia>
        <ItemContent>
          <ItemTitle class="line-clamp-1">{t.title}</ItemTitle>
        </ItemContent>
        <ItemContent class="flex-none justify-end">
          <span class="text-sm tabular-nums">{t.amount}</span>
        </ItemContent>
      </Item>
    </div>
  );
}
