import { cn } from "@statosphere/ui/lib/cn"

import { Button } from "@statosphere/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@statosphere/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@statosphere/ui/drawer"
import { Input } from "@statosphere/ui/input"
import { Label } from "@statosphere/ui/label"

export default function DrawerDialogDemo() {
  return (
    <>
      <Dialog>
        <DialogTrigger
          render={<Button variant="outline" class="max-md:hidden" />}
        >
          Edit Profile
        </DialogTrigger>
        <DialogContent class="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>
              Make changes to your profile here. Click save when you're
              done.
            </DialogDescription>
          </DialogHeader>
          <ProfileForm id="desktop" />
        </DialogContent>
      </Dialog>
      <Drawer>
        <DrawerTrigger
          render={<Button variant="outline" class="md:hidden" />}
        >
          Edit Profile
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader class="text-left">
            <DrawerTitle>Edit profile</DrawerTitle>
            <DrawerDescription>
              Make changes to your profile here. Click save when you're done.
            </DrawerDescription>
          </DrawerHeader>
          <ProfileForm id="mobile" class="p-4" />
        </DrawerContent>
      </Drawer>
    </>
  )
}

function ProfileForm({ id, class: look }: { id: string; class?: string }) {
  return (
    <form class={cn("grid items-start gap-6", look)}>
      <div class="grid gap-3">
        <Label for={`${id}-email`}>Email</Label>
        <Input type="email" id={`${id}-email`} value="shadcn@example.com" />
      </div>
      <div class="grid gap-3">
        <Label for={`${id}-username`}>Username</Label>
        <Input id={`${id}-username`} value="@shadcn" />
      </div>
      <Button type="submit">Save changes</Button>
    </form>
  )
}
