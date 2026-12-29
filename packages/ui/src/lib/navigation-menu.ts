export type NavigationMenuValue = string | number | boolean;

export type NavigationMenuChange = CustomEvent<{ value: NavigationMenuValue | null; event: Event }>;

declare global {
  namespace JSX {
    interface HandlerEvents {
      onNavigationMenuChange: NavigationMenuChange;
      onNavigationMenuComplete: CustomEvent<boolean>;
    }
  }
}
