import { Button } from "@statosphere/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@statosphere/ui/dialog";
import { Field, FieldGroup } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import { Label } from "@statosphere/ui/label";
import { Translation } from "../lib/language";

const texts = {
  en: {
    openDialog: "Open Dialog",
    editProfile: "Edit profile",
    description:
      "Make changes to your profile here. Click save when you're done.",
    name: "Name",
    username: "Username",
    cancel: "Cancel",
    saveChanges: "Save changes",
  },
  ar: {
    openDialog: "فتح الحوار",
    editProfile: "تعديل الملف الشخصي",
    description:
      "قم بإجراء تغييرات على ملفك الشخصي هنا. انقر فوق حفظ عند الانتهاء.",
    name: "الاسم",
    username: "اسم المستخدم",
    cancel: "إلغاء",
    saveChanges: "حفظ التغييرات",
  },
  he: {
    openDialog: "פתח דיאלוג",
    editProfile: "ערוך פרופיל",
    description: "בצע שינויים בפרופיל שלך כאן. לחץ על שמור כשתסיים.",
    name: "שם",
    username: "שם משתמש",
    cancel: "בטל",
    saveChanges: "שמור שינויים",
  },
};

export default function DialogRtl() {
  const { language, dir } = $use(Translation);
  const t = texts[language];

  return (
    <Dialog>
      <form>
        <DialogTrigger render={<Button variant="outline" />}>
          {t.openDialog}
        </DialogTrigger>
        <DialogContent
          class="sm:max-w-sm"
          dir={dir}
          data-lang={dir === "rtl" ? language : undefined}
        >
          <DialogHeader>
            <DialogTitle>{t.editProfile}</DialogTitle>
            <DialogDescription>{t.description}</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <Label for="name-1">{t.name}</Label>
              <Input id="name-1" name="name" value="Pedro Duarte" />
            </Field>
            <Field>
              <Label for="username-1">{t.username}</Label>
              <Input id="username-1" name="username" value="@peduarte" />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              {t.cancel}
            </DialogClose>
            <Button type="submit">{t.saveChanges}</Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}
