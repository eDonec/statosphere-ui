import { ChevronDownIcon, DotIcon } from "@statosphere/ui/icons/lucide";

import { Translation } from "../lib/language";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@statosphere/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu";

const translations = {
  en: {
    home: "Home",
    components: "Components",
    documentation: "Documentation",
    themes: "Themes",
    github: "GitHub",
    breadcrumb: "Breadcrumb",
  },
  ar: {
    home: "الرئيسية",
    components: "المكونات",
    documentation: "التوثيق",
    themes: "السمات",
    github: "جيت هاب",
    breadcrumb: "مسار التنقل",
  },
  he: {
    home: "בית",
    components: "רכיבים",
    documentation: "תיעוד",
    themes: "ערכות נושא",
    github: "גיטהאב",
    breadcrumb: "פירורי לחם",
  },
};

export default function BreadcrumbRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <Breadcrumb dir={dir}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={(props) => <a href="/" {...props} />}>{t.home}</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <DotIcon />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <DropdownMenu>
            <DropdownMenuTrigger render={(props) => <button {...props} class="flex items-center gap-1" />}>
              {t.components}
              <ChevronDownIcon data-icon="inline-end" class="size-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align={dir === "rtl" ? "end" : "start"}
              data-lang={dir === "rtl" ? language : undefined}
              dir={dir}
            >
              <DropdownMenuGroup>
                <DropdownMenuItem>{t.documentation}</DropdownMenuItem>
                <DropdownMenuItem>{t.themes}</DropdownMenuItem>
                <DropdownMenuItem>{t.github}</DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <DotIcon />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>{t.breadcrumb}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
