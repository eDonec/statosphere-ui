import { ChevronRightIcon, ExternalLinkIcon } from "@statosphere/ui/icons/lucide";

import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@statosphere/ui/item";

export default function ItemLink() {
  return (
    <div class="flex w-full max-w-md flex-col gap-4">
      <Item render={(props) => <a href="#" {...props} />}>
        <ItemContent>
          <ItemTitle>Visit our documentation</ItemTitle>
          <ItemDescription>Learn how to get started with our components.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRightIcon class="size-4" />
        </ItemActions>
      </Item>
      <Item variant="outline" render={(props) => <a href="#" target="_blank" rel="noopener noreferrer" {...props} />}>
        <ItemContent>
          <ItemTitle>External resource</ItemTitle>
          <ItemDescription>Opens in a new tab with security attributes.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ExternalLinkIcon class="size-4" />
        </ItemActions>
      </Item>
    </div>
  );
}
