import { Translation } from "../lib/language";
import { AspectRatio } from "@statosphere/ui/aspect-ratio";

const translations = {
  en: {
    caption: "Beautiful landscape",
  },
  ar: {
    caption: "منظر طبيعي جميل",
  },
  he: {
    caption: "נוף יפה",
  },
};

export default function AspectRatioRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <figure class="w-full max-w-sm" dir={dir}>
      <AspectRatio ratio={16 / 9} class="rounded-lg bg-muted">
        <img
          src="https://avatar.vercel.sh/shadcn1"
          alt="Photo"
          class="absolute inset-0 size-full rounded-lg object-cover grayscale dark:brightness-20"
        />
      </AspectRatio>
      <figcaption class="mt-2 text-center text-sm text-muted-foreground">{t.caption}</figcaption>
    </figure>
  );
}
