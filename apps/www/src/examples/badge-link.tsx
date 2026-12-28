import { ArrowUpRightIcon } from "@statosphere/ui/icons/lucide";

import { Badge } from "@statosphere/ui/badge";

export default function BadgeAsLink() {
  return (
    <Badge render={(props) => <a href="#link" {...props} />}>
      Open Link <ArrowUpRightIcon data-icon="inline-end" />
    </Badge>
  );
}
