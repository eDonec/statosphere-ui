import { Button } from "@statosphere/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@statosphere/ui/popover";
import { Translation } from "../lib/language";

const texts = {
  en: {
    title: "Dimensions",
    description: "Set the dimensions for the layer.",
    "inline-start": "Inline Start",
    left: "Left",
    top: "Top",
    bottom: "Bottom",
    right: "Right",
    "inline-end": "Inline End",
  },
  ar: {
    title: "الأبعاد",
    description: "تعيين الأبعاد للطبقة.",
    "inline-start": "بداية السطر",
    left: "يسار",
    top: "أعلى",
    bottom: "أسفل",
    right: "يمين",
    "inline-end": "نهاية السطر",
  },
  he: {
    title: "מימדים",
    description: "הגדר את המימדים לשכבה.",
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

export default function PopoverRtl() {
  const { language, dir } = $use(Translation);
  const t = texts[language];

  return (
    <div class="grid gap-4">
      <div class="flex flex-wrap justify-center gap-2">
        {physicalSides.map((side) => (
          <Popover key={side}>
            <PopoverTrigger render={<Button variant="outline" />}>
              {t[side]}
            </PopoverTrigger>
            <PopoverContent side={side} dir={dir}>
              <PopoverHeader>
                <PopoverTitle>{t.title}</PopoverTitle>
                <PopoverDescription>{t.description}</PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>
        ))}
      </div>
      <div class="flex flex-wrap justify-center gap-2">
        {logicalSides.map((side) => (
          <Popover key={side}>
            <PopoverTrigger render={<Button variant="outline" />}>
              {t[side]}
            </PopoverTrigger>
            <PopoverContent side={side} dir={dir}>
              <PopoverHeader>
                <PopoverTitle>{t.title}</PopoverTitle>
                <PopoverDescription>{t.description}</PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>
        ))}
      </div>
    </div>
  );
}
