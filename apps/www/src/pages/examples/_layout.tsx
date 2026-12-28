import type { LayoutProps } from "statosphere";
import { ExamplesNav } from "../../examples-pages/nav";
import { Hero } from "../../shell/page-header";
import { texts } from "../../shell/texts";

export default function ExamplesLayout({ children, url }: LayoutProps) {
  return (
    <>
      <Hero {...texts.examples} wide first={{ href: "/docs/installation/", label: "Get Started" }} second={{ href: "/docs/components/", label: "View Components" }} />
      <ExamplesNav path={url.pathname} />
      <div class="container-wrapper flex flex-1 flex-col section-soft pb-6">
        <div class="container flex flex-1 scroll-mt-20 flex-col theme-container">
          <div class="flex flex-col overflow-hidden rounded-lg border bg-background bg-clip-padding has-[[data-slot=rtl-components]]:overflow-visible has-[[data-slot=rtl-components]]:border-0 has-[[data-slot=rtl-components]]:bg-transparent md:flex-1 xl:rounded-xl">
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
