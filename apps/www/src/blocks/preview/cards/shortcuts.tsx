import { Card, CardContent } from "@statosphere/ui/card"
import {
  Item,
  ItemActions,
  ItemGroup,
  ItemHeader,
  ItemSeparator,
  ItemTitle,
} from "@statosphere/ui/item"
import { Kbd } from "@statosphere/ui/kbd"

const shortcuts = [
  { label: "Search", keys: ["⌘", "K"] },
  { label: "Quick Actions", keys: ["⌘", "J"] },
  { label: "New File", keys: ["⌘", "N"] },
  { label: "Save", keys: ["⌘", "S"] },
  { label: "Toggle Sidebar", keys: ["⌘", "B"] },
] as const

export function Shortcuts() {
  return (
    <Card>
      <CardContent>
        <div class="flex flex-col gap-3">
          <div class="text-sm font-medium">Shortcuts</div>
          <ItemGroup class="gap-2 text-muted-foreground" data-size="xs">
            {shortcuts.map(({ label, keys }, i) => (
              <>
                {i > 0 && <ItemSeparator />}
                <Item
                  variant="default"
                  size="xs"
                  class="border-0 px-0 py-0"
                >
                  <ItemHeader>
                    <ItemTitle class="font-normal">{label}</ItemTitle>
                    <ItemActions>
                      <div class="flex gap-1">
                        {keys.map((key) => (
                          <Kbd>{key}</Kbd>
                        ))}
                      </div>
                    </ItemActions>
                  </ItemHeader>
                </Item>
              </>
            ))}
          </ItemGroup>
        </div>
      </CardContent>
    </Card>
  )
}
