import { ItalicIcon } from "@statosphere/ui/icons/lucide";

import { Toggle } from "@statosphere/ui/toggle";

export default function ToggleText() {
  return (
    <Toggle aria-label="Toggle italic">
      <ItalicIcon />
      Italic
    </Toggle>
  );
}
