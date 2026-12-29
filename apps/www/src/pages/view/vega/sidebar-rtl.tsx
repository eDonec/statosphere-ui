import { LanguageSelector } from "../../../examples-pages/languages";
import Example from "../../../examples/sidebar-rtl";
import { languages, Translation } from "../../../lib/language";
import { Meta } from "../../../shell/meta";
import { Nova } from "../../../styles/nova";

const shown = {
  en: "hidden group-data-[language=en]/language:block",
  ar: "hidden group-data-[language=ar]/language:block",
  he: "hidden group-data-[language=he]/language:block",
};

export default function View() {
  return (
    <div class="style-nova bg-background">
      <Meta title="sidebar-rtl" description="A sidebar in a language that is written from right to left." picture="site" />
      <Nova />
      <LanguageSelector>
        {languages.map(({ value, dir }) => (
          <div lang={value} dir={dir} class={shown[value]}>
            <Translation.Provider value={{ language: value, dir }}>
              <Example />
            </Translation.Provider>
          </div>
        ))}
      </LanguageSelector>
    </div>
  );
}
