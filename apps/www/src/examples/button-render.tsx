import { buttonVariants } from "@statosphere/ui/button";

export default function ButtonRender() {
  return (
    <a
      href="#"
      class={buttonVariants({ variant: "secondary", size: "sm" })}
    >
      Login
    </a>
  );
}
