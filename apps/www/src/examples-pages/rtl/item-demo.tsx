import { BadgeCheckIcon, ChevronRightIcon } from "@statosphere/ui/icons/lucide";

import { Button } from "@statosphere/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@statosphere/ui/item";

export function ItemDemo() {
  return (
    <div dir="rtl" class="flex w-full max-w-md flex-col gap-6">
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>المصادقة الثنائية</ItemTitle>
          <ItemDescription class="text-pretty xl:hidden 2xl:block">
            التحقق عبر البريد الإلكتروني أو رقم الهاتف.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">تفعيل</Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="sm">
        <ItemMedia>
          <BadgeCheckIcon class="size-5" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>تم التحقق من ملفك الشخصي.</ItemTitle>
        </ItemContent>
        <ItemActions>
          <ChevronRightIcon class="size-4 rtl:rotate-180" />
        </ItemActions>
      </Item>
    </div>
  );
}
