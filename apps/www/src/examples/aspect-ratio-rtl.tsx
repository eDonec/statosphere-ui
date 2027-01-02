import { Translation } from "../lib/language";
import { AspectRatio } from "@statosphere/ui/aspect-ratio";

const translations = {
  en: {
    caption: "Beautiful landscape",
  },
  ar: {
    caption: "منظر طبيعي جميل",
  },
};

export default function AspectRatioRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <figure class="w-full max-w-sm" dir={dir}>
      <AspectRatio ratio={16 / 9} class="rounded-lg bg-muted">
        <img
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9' width='160' height='90'%3E%3Cpath fill='%23a1a1aa' d='M0 0h16v9H0z'/%3E%3Cpath fill='%2352525b' d='M0 7l4-3 4 3 5-5 3 3v4H0z'/%3E%3C/svg%3E"
          alt="Photo"
          class="absolute inset-0 size-full rounded-lg object-cover grayscale dark:brightness-20"
        />
      </AspectRatio>
      <figcaption class="mt-2 text-center text-sm text-muted-foreground">{t.caption}</figcaption>
    </figure>
  );
}
