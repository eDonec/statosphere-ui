import { Button } from "@statosphere/ui/button";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@statosphere/ui/drawer";
import { record } from "../record";

export const Handler = () => (
  <Drawer>
    <DrawerTrigger onClick={() => record("click")}>Open</DrawerTrigger>
    <DrawerContent><DrawerTitle>Title</DrawerTitle></DrawerContent>
  </Drawer>
);

export const HandlerOnRender = () => (
  <Drawer>
    <DrawerTrigger render={<Button variant="outline" />} onClick={() => record("click")}>Open</DrawerTrigger>
    <DrawerContent><DrawerTitle>Title</DrawerTitle></DrawerContent>
  </Drawer>
);
