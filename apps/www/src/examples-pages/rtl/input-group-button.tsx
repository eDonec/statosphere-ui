import { IconInfoCircle, IconStar } from "@statosphere/ui/icons/tabler";

import { Translation } from "../../lib/language";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@statosphere/ui/input-group";
import { Label } from "@statosphere/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@statosphere/ui/popover";

const translations = {
  ar: {
    dir: "rtl" as const,
    inputLabel: "السعر",
    info: "معلومات",
    priceInfo: "أدخل السعر بالريال السعودي.",
    priceDescription: "سيتم تحويل السعر تلقائياً.",
    favorite: "مفضل",
    currency: "ر.س",
  },
  he: {
    dir: "rtl" as const,
    inputLabel: "מחיר",
    info: "מידע",
    priceInfo: "הזן את המחיר בשקלים.",
    priceDescription: "המחיר יומר אוטומטית.",
    favorite: "מועדף",
    currency: "₪",
  },
};

export function InputGroupButtonExample() {
  const { language } = $use(Translation);
  const lang = language === "he" ? "he" : "ar";
  const t = translations[lang];
  let favorite = $state(false);

  return (
    <div dir={t.dir} class="grid w-full max-w-sm gap-6">
      <Label for={`input-secure-rtl-${lang}`} class="sr-only">
        {t.inputLabel}
      </Label>
      <InputGroup class="[--radius:9999px]">
        <InputGroupInput id={`input-secure-rtl-${lang}`} class="pe-0.5!" />
        <InputGroupAddon>
          <Popover>
            <PopoverTrigger
              render={
                <InputGroupButton
                  variant="secondary"
                  size="icon-xs"
                  aria-label={t.info}
                />
              }
            >
              <IconInfoCircle />
            </PopoverTrigger>
            <PopoverContent
              align="end"
              alignOffset={10}
              class="flex flex-col gap-1 rounded-xl text-sm"
              data-lang={lang}
              dir={t.dir}
            >
              <p class="font-medium">{t.priceInfo}</p>
              <p>{t.priceDescription}</p>
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
        <InputGroupAddon class="text-muted-foreground">
          {t.currency}
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            class="group/favorite"
            aria-pressed={favorite}
            onClick={() => (favorite = !favorite)}
            size="icon-xs"
            aria-label={t.favorite}
          >
            <IconStar class="group-aria-pressed/favorite:fill-primary group-aria-pressed/favorite:stroke-primary" />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
