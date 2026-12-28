import { Translation } from "../lib/language";
import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group";

const texts = {
  en: {
    list: "List",
    grid: "Grid",
    cards: "Cards",
  },
  ar: {
    list: "قائمة",
    grid: "شبكة",
    cards: "بطاقات",
  },
  he: {
    list: "רשימה",
    grid: "רשת",
    cards: "כרטיסים",
  },
};

export default function ToggleGroupRtl() {
  const { language, dir } = $use(Translation);
  const t = texts[language];

  return (
    <ToggleGroup variant="outline" defaultValue={["list"]} dir={dir}>
      <ToggleGroupItem value="list" aria-label={t.list}>
        {t.list}
      </ToggleGroupItem>
      <ToggleGroupItem value="grid" aria-label={t.grid}>
        {t.grid}
      </ToggleGroupItem>
      <ToggleGroupItem value="cards" aria-label={t.cards}>
        {t.cards}
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
