import { BookmarkIcon } from "@statosphere/ui/icons/lucide";

import { Toggle } from "@statosphere/ui/toggle";

export default function ToggleDemo() {
  return (
    <Toggle aria-label="Toggle bookmark" size="sm" variant="outline">
      <BookmarkIcon class="group-aria-pressed/toggle:fill-foreground" />
      Bookmark
    </Toggle>
  );
}
