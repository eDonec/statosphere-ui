import { Button } from "@statosphere/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@statosphere/ui/empty";
import { Spinner } from "@statosphere/ui/spinner";

export function SpinnerEmpty() {
  return (
    <Empty class="w-full border md:p-6" dir="rtl">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Spinner />
        </EmptyMedia>
        <EmptyTitle>جارٍ معالجة طلبك</EmptyTitle>
        <EmptyDescription>يرجى الانتظار بينما نعالج طلبك. لا تقم بتحديث الصفحة.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" size="sm">
          إلغاء
        </Button>
      </EmptyContent>
    </Empty>
  );
}
