import { Calendar } from "@statosphere/ui/calendar"
import {
  SidebarGroup,
  SidebarGroupContent,
} from "@statosphere/ui/sidebar"

export function DatePicker() {
  return (
    <SidebarGroup class="px-0">
      <SidebarGroupContent>
        <Calendar
          mode="single"
          selected="XXXX-XX-12"
          captionLayout="dropdown"
          class="bg-transparent [--cell-size:2.1rem]"
        />
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
