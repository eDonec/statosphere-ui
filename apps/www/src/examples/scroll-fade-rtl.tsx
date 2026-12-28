import { Translation } from "../lib/language";

const translations = {
  en: {
    design: "Design",
    engineering: "Engineering",
    marketing: "Marketing",
    product: "Product",
    research: "Research",
    sales: "Sales",
    support: "Support",
    operations: "Operations",
    finance: "Finance",
    legal: "Legal",
  },
  ar: {
    design: "تصميم",
    engineering: "هندسة",
    marketing: "تسويق",
    product: "منتج",
    research: "أبحاث",
    sales: "مبيعات",
    support: "دعم",
    operations: "عمليات",
    finance: "مالية",
    legal: "قانوني",
  },
  he: {
    design: "עיצוב",
    engineering: "הנדסה",
    marketing: "שיווק",
    product: "מוצר",
    research: "מחקר",
    sales: "מכירות",
    support: "תמיכה",
    operations: "תפעול",
    finance: "כספים",
    legal: "משפטי",
  },
};

export default function ScrollFadeRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <div class="mx-auto w-full max-w-xs overflow-hidden rounded-2xl border" dir={dir}>
      <div class="scroll-fade-x scrollbar-none overflow-x-auto">
        <div class="flex w-max gap-1.5 p-1.5">
          {Object.values(t).map((tag) => (
            <div key={tag} class="shrink-0 rounded-lg bg-muted px-3 py-2.5 text-sm">
              {tag}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
