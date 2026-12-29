import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@statosphere/ui/navigation-menu";

export default function Page() {
  return (
    <main>
      <NavigationMenu onValueChange={(value) => console.log(value)}>
        <NavigationMenuList>
          <NavigationMenuItem value="start">
            <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#introduction">Introduction</NavigationMenuLink>
              <NavigationMenuLink href="#installation">Installation</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#docs">Docs</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </main>
  );
}
