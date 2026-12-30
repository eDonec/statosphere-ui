import { BellIcon, MailIcon, MessageSquareIcon } from "@statosphere/ui/icons/lucide"

import { Button } from "@statosphere/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@statosphere/ui/dropdown-menu"

export default function DropdownMenuCheckboxesIcons() {
  let notifications = $state({
    email: true,
    sms: false,
    push: true,
  })

  return (
    <div class="contents">
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          Notifications
        </DropdownMenuTrigger>
        <DropdownMenuContent class="w-48">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Notification Preferences</DropdownMenuLabel>
            <DropdownMenuCheckboxItem
              checked={notifications.email}
              onCheckedChange={(checked) => (notifications = { ...notifications, email: checked })}
            >
              <MailIcon />
              Email notifications
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={notifications.sms}
              onCheckedChange={(checked) => (notifications = { ...notifications, sms: checked })}
            >
              <MessageSquareIcon />
              SMS notifications
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={notifications.push}
              onCheckedChange={(checked) => (notifications = { ...notifications, push: checked })}
            >
              <BellIcon />
              Push notifications
            </DropdownMenuCheckboxItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
