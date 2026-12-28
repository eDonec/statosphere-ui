import { ItemGroup, ItemSeparator, Item, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions, ItemHeader, ItemFooter } from "@statosphere/ui/item";

export default function Page() {
  return (
    <main>
      <ItemGroup>
        <Item variant="outline">
          <ItemHeader>Header</ItemHeader>
          <ItemMedia variant="icon">0</ItemMedia>
          <ItemContent>
            <ItemTitle>Title</ItemTitle>
            <ItemDescription>Text</ItemDescription>
          </ItemContent>
          <ItemActions>Open</ItemActions>
          <ItemFooter>Footer</ItemFooter>
        </Item>
        <ItemSeparator />
      </ItemGroup>
    </main>
  );
}
