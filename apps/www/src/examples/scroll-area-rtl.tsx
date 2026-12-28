import { Translation } from "../lib/language";
import { ScrollArea } from "@statosphere/ui/scroll-area";
import { Separator } from "@statosphere/ui/separator";

const tags = Array.from({ length: 50 }, (_, index) => `v1.2.0-beta.${50 - index}`);

const texts = {
  en: {
    tags: "Tags",
  },
  ar: {
    tags: "العلامات",
  },
  he: {
    tags: "תגיות",
  },
};

export default function ScrollAreaRtl() {
  const { language, dir } = $use(Translation);
  const t = texts[language];

  return (
    <ScrollArea class="h-72 w-48 rounded-md border" dir={dir}>
      <div class="p-4">
        <h4 class="mb-4 text-sm leading-none font-medium">{t.tags}</h4>
        {tags.map((tag) => (
          <>
            <div class="text-sm">{tag}</div>
            <Separator class="my-2" />
          </>
        ))}
      </div>
    </ScrollArea>
  );
}
