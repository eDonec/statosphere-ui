import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@statosphere/ui/menubar";

export default function Page() {
  return (
    <main>
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>Open</MenubarTrigger>
          <MenubarContent>
            <MenubarGroup>
              <MenubarLabel>Account</MenubarLabel>
              <MenubarItem>
                Profile <MenubarShortcut>P</MenubarShortcut>
              </MenubarItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>Invite</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>Email</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarCheckboxItem defaultChecked onCheckedChange={(checked) => console.log(checked)}>
              Status bar
            </MenubarCheckboxItem>
            <MenubarRadioGroup defaultValue="top" onValueChange={(value) => console.log(value)}>
              <MenubarRadioItem value="top">Top</MenubarRadioItem>
              <MenubarRadioItem value="bottom">Bottom</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </main>
  );
}
