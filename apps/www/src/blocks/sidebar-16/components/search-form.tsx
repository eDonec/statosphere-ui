import type { Props } from "@statosphere/ui/lib/props"
import { Label } from "@statosphere/ui/label"
import { SidebarInput } from "@statosphere/ui/sidebar"
import { Icon } from "@statosphere/ui/icons"

export function SearchForm({ ...props }: Props<"form">) {
  return (
    <form {...props}>
      <div class="relative">
        <Label for="search" class="sr-only">
          Search
        </Label>
        <SidebarInput
          id="search"
          placeholder="Type to search..."
          class="h-8 ps-7"
        />
        <Icon
          lucide="SearchIcon"
          tabler="IconSearch"
          hugeicons="SearchIcon"
          phosphor="MagnifyingGlassIcon"
          remixicon="RiSearchLine"
          class="pointer-events-none absolute top-1/2 start-2 size-4 -translate-y-1/2 opacity-50 select-none"
        />
      </div>
    </form>
  )
}
