import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@statosphere/ui/avatar"
import { Button } from "@statosphere/ui/button"
import { Card, CardContent } from "@statosphere/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@statosphere/ui/empty"

export function NoTeamMembers() {
  return (
    <Card>
      <CardContent>
        <Empty class="h-56 border">
          <EmptyHeader>
            <EmptyMedia>
              <AvatarGroup class="grayscale">
                <Avatar size="lg">
                  <AvatarImage
                    src="/avatars/amira.svg"
                    alt="@amira"
                  />
                  <AvatarFallback>AH</AvatarFallback>
                </Avatar>
                <Avatar size="lg">
                  <AvatarImage
                    src="/avatars/jonas.svg"
                    alt="@jonas"
                  />
                  <AvatarFallback>JW</AvatarFallback>
                </Avatar>
                <Avatar size="lg">
                  <AvatarImage
                    src="/avatars/mei.svg"
                    alt="@mei"
                  />
                  <AvatarFallback>MT</AvatarFallback>
                </Avatar>
              </AvatarGroup>
            </EmptyMedia>
            <EmptyTitle>No Team Members</EmptyTitle>
            <EmptyDescription>
              Invite your team to collaborate on this project.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="sm">Invite Members</Button>
          </EmptyContent>
        </Empty>
      </CardContent>
    </Card>
  )
}
