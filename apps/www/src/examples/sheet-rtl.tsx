import { Translation } from "../lib/language";
import { Button } from "@statosphere/ui/button";
import { Field, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@statosphere/ui/sheet";

const translations = {
  en: {
    open: "Open",
    editProfile: "Edit profile",
    description:
      "Make changes to your profile here. Click save when you're done.",
    name: "Name",
    username: "Username",
    save: "Save changes",
    close: "Close",
  },
  ar: {
    open: "فتح",
    editProfile: "تعديل الملف الشخصي",
    description:
      "قم بإجراء تغييرات على ملفك الشخصي هنا. انقر حفظ عند الانتهاء.",
    name: "الاسم",
    username: "اسم المستخدم",
    save: "حفظ التغييرات",
    close: "إغلاق",
  },
  he: {
    open: "פתח",
    editProfile: "עריכת פרופיל",
    description: "בצע שינויים בפרופיל שלך כאן. לחץ שמור כשתסיים.",
    name: "שם",
    username: "שם משתמש",
    save: "שמור שינויים",
    close: "סגור",
  },
};

export default function SheetRtl() {
  const { language, dir } = $use(Translation);
  const t = translations[language];

  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>
        {t.open}
      </SheetTrigger>
      <SheetContent
        dir={dir}
        side={dir === "rtl" ? "left" : "right"}
        data-lang={dir === "rtl" ? language : undefined}
      >
        <SheetHeader>
          <SheetTitle>{t.editProfile}</SheetTitle>
          <SheetDescription>{t.description}</SheetDescription>
        </SheetHeader>
        <FieldGroup class="px-4">
          <Field>
            <FieldLabel for="sheet-rtl-name">{t.name}</FieldLabel>
            <Input id="sheet-rtl-name" value="Pedro Duarte" />
          </Field>
          <Field>
            <FieldLabel for="sheet-rtl-username">{t.username}</FieldLabel>
            <Input id="sheet-rtl-username" value="peduarte" />
          </Field>
        </FieldGroup>
        <SheetFooter>
          <Button type="submit">{t.save}</Button>
          <SheetClose render={<Button variant="outline" />}>
            {t.close}
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
