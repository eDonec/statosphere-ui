import type { LayoutProps } from "statosphere";
import { Sidebar } from "../../../docs-engine/components/sidebar";

export default function DocsLayout({ children, url }: LayoutProps) {
  return (
    <div class="container-wrapper flex flex-1 flex-col px-2">
      <div
        class="flex min-h-min w-full flex-1 items-start px-0 [--sidebar-width:calc(var(--spacing)*72)] [--top-spacing:0] lg:grid lg:grid-cols-[var(--sidebar-width)_minmax(0,1fr)] lg:[--top-spacing:calc(var(--spacing)*4)] 3xl:fixed:container 3xl:fixed:px-3"
      >
        <Sidebar path={url.pathname} />
        <div class="h-full w-full">{children}</div>
      </div>
    </div>
  );
}
