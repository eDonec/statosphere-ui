import { Button } from "@statosphere/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@statosphere/ui/hover-card";
import { Translation } from "../lib/language";

const texts = {
  en: {
    trigger: "Wireless Headphones",
    name: "Wireless Headphones",
    price: "$99.99",
    "inline-start": "Inline Start",
    left: "Left",
    top: "Top",
    bottom: "Bottom",
    right: "Right",
    "inline-end": "Inline End",
  },
  ar: {
    trigger: "سماعات لاسلكية",
    name: "سماعات لاسلكية",
    price: "٩٩.٩٩ $",
    "inline-start": "بداية السطر",
    left: "يسار",
    top: "أعلى",
    bottom: "أسفل",
    right: "يمين",
    "inline-end": "نهاية السطر",
  },
  he: {
    trigger: "אוזניות אלחוטיות",
    name: "אוזניות אלחוטיות",
    price: "99.99 $",
    "inline-start": "תחילת השורה",
    left: "שמאל",
    top: "למעלה",
    bottom: "למטה",
    right: "ימין",
    "inline-end": "סוף השורה",
  },
};

const physicalSides = ["left", "top", "bottom", "right"] as const
const logicalSides = ["inline-start", "inline-end"] as const

export default function HoverCardRtl() {
  const { language, dir } = $use(Translation);
  const t = texts[language];

  return (
    <div class="grid gap-4">
      <div class="flex flex-wrap justify-center gap-2">
        {physicalSides.map((side) => (
          <HoverCard key={side}>
            <HoverCardTrigger
              delay={10}
              closeDelay={100}
              render={<Button variant="outline" />}
            >
              {t[side]}
            </HoverCardTrigger>
            <HoverCardContent
              side={side}
              class="flex w-64 flex-col gap-1"
              dir={dir}
            >
              <div class="font-semibold">{t.name}</div>
              <div class="text-sm text-muted-foreground">{t.price}</div>
            </HoverCardContent>
          </HoverCard>
        ))}
      </div>
      <div class="flex flex-wrap justify-center gap-2">
        {logicalSides.map((side) => (
          <HoverCard key={side}>
            <HoverCardTrigger
              delay={10}
              closeDelay={100}
              render={<Button variant="outline" />}
            >
              {t[side]}
            </HoverCardTrigger>
            <HoverCardContent
              side={side}
              class="flex w-64 flex-col gap-1"
              dir={dir}
            >
              <div class="font-semibold">{t.name}</div>
              <div class="text-sm text-muted-foreground">{t.price}</div>
            </HoverCardContent>
          </HoverCard>
        ))}
      </div>
    </div>
  );
}
