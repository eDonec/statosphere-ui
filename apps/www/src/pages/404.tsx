import { buttonVariants } from "@statosphere/ui/button";
import { Meta } from "../shell/meta";
import { PageActions, PageHeader, PageHeaderDescription, PageHeaderHeading } from "../shell/page-header";
import { Nova } from "../styles/nova";

export default function NotFound() {
  return (
    <PageHeader class="my-auto">
      <Meta title="Page not found" description="There is no page at this address." />
      <Nova />
      <PageHeaderHeading>There is no page here</PageHeaderHeading>
      <PageHeaderDescription>The address is wrong, or the page has moved.</PageHeaderDescription>
      <PageActions>
        <a href="/" data-slot="button" class={buttonVariants({ class: "h-[35px]" })}>
          Home
        </a>
        <a href="/docs/components/" data-slot="button" class={buttonVariants({ variant: "secondary" })}>
          View Components
        </a>
      </PageActions>
    </PageHeader>
  );
}
