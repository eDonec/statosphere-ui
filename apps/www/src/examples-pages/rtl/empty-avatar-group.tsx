import { PlusIcon } from "@statosphere/ui/icons/lucide";

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@statosphere/ui/avatar";
import { Button } from "@statosphere/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@statosphere/ui/empty";

export function EmptyAvatarGroup() {
  return (
    <Empty class="flex-none border py-10" dir="rtl">
      <EmptyHeader>
        <EmptyMedia>
          <AvatarGroup class="grayscale">
            <Avatar>
              <AvatarImage src="/avatars/amira.svg" alt="@amira" />
              <AvatarFallback>AH</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarImage
                src="/avatars/jonas.svg"
                alt="@jonas"
              />
              <AvatarFallback>JW</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarImage
                src="/avatars/mei.svg"
                alt="@mei"
              />
              <AvatarFallback>MT</AvatarFallback>
            </Avatar>
          </AvatarGroup>
        </EmptyMedia>
        <EmptyTitle>لا يوجد أعضاء في الفريق</EmptyTitle>
        <EmptyDescription>قم بدعوة فريقك للتعاون في هذا المشروع.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">
          <PlusIcon />
          دعوة أعضاء
        </Button>
      </EmptyContent>
    </Empty>
  );
}
