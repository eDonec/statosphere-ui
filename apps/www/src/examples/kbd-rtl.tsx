import { Translation } from "../lib/language";
import { Kbd, KbdGroup } from "@statosphere/ui/kbd";

const translations = {
  en: {},
  ar: {},
  he: {},
};

export default function KbdRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <div class="flex flex-col items-center gap-4" dir={dir}>
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>⇧</Kbd>
        <Kbd>⌥</Kbd>
        <Kbd>⌃</Kbd>
      </KbdGroup>
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <span>+</span>
        <Kbd>B</Kbd>
      </KbdGroup>
    </div>
  );
}
