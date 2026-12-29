import type { Children } from "statosphere";
import { type Language, languages } from "../lib/language";

export function LanguageSelector({ children }: { children: Children }) {
  let language = $state<Language>("ar");
  return (
    <div data-language={language} class="group/language relative">
      <select
        aria-label="Language"
        class="absolute top-4 right-4 z-10 h-8 w-36 rounded-md border border-input bg-background px-2 text-sm outline-none group-not-data-[language=en]/language:right-auto group-not-data-[language=en]/language:left-4 focus-visible:ring-3 focus-visible:ring-ring/50"
        value={language}
        onChange={(event) => (language = event.currentTarget.value as Language)}
      >
        {languages.map(({ value, label }) => (
          <option value={value}>{label}</option>
        ))}
      </select>
      {children}
    </div>
  );
}
