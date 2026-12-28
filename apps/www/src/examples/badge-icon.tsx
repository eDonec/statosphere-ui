import { BadgeCheck, BookmarkIcon } from "@statosphere/ui/icons/lucide";

import { Badge } from "@statosphere/ui/badge";

export default function BadgeWithIconLeft() {
  return (
    <div class="flex flex-wrap gap-2">
      <Badge variant="secondary">
        <BadgeCheck data-icon="inline-start" />
        Verified
      </Badge>
      <Badge variant="outline">
        Bookmark
        <BookmarkIcon data-icon="inline-end" />
      </Badge>
    </div>
  );
}
