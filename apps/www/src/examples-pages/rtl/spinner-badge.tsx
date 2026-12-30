import { Badge } from "@statosphere/ui/badge";
import { Spinner } from "@statosphere/ui/spinner";

export function SpinnerBadge() {
  return (
    <div dir="rtl" class="flex items-center gap-2">
      <Badge>
        <Spinner />
        جارٍ المزامنة
      </Badge>
      <Badge variant="secondary">
        <Spinner />
        جارٍ التحديث
      </Badge>
      <Badge variant="outline">
        <Spinner />
        جارٍ التحميل
      </Badge>
    </div>
  );
}
