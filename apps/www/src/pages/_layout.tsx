import sans from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2";
import { Toaster as Sonner } from "@statosphere/ui/sonner";
import { Toaster } from "@statosphere/ui/toast";
import { TooltipProvider } from "@statosphere/ui/tooltip";
import { Head, type LayoutProps } from "statosphere";
import { site, themeColors } from "../config";
import { attributesOf, DEFAULT_DESIGN } from "../create/design";
import { appearance } from "../shell/appearance";
import { Footer } from "../shell/footer";
import { Header } from "../shell/header";
import "../styles/shared.css";
import "../shell/fonts.css";

const plain = { ...attributesOf(DEFAULT_DESIGN), class: `style-${DEFAULT_DESIGN.style}` };
const typeset = { ...plain, "data-font": "geist", "data-mono": "geist-mono" };
const framed = (path: string) => (path.startsWith("/preview/typeset/") ? typeset : path.startsWith("/preview/") ? plain : {});
const inGeist = /^\/(?!preview\/(?!typeset\/))/;
const alone = /^\/(view|preview)\//;
const designer = /^\/(create|typeset)\//;
const docs = /^\/docs\//;
const soft = /^\/(blocks|examples)\//;
const styledByPage = /^\/(|404\/|(colors|examples|blocks|create|typeset|sera)\/.*)$/;
const withSonner =
  /^\/(colors|examples\/(dashboard|playground)|preview\/(combobox|input-group|sonner)-example|docs\/(changelog\/2023-12-new-components|components\/(drawer|sonner))|view\/[^/]+\/dashboard-01)\//;
const withToasts = /^\/(preview\/toast-example|docs\/(changelog\/2026-07-toast|components\/toast))\//;

export default function Root({ children, url }: LayoutProps) {
  return (
    <html lang="en" data-slot="site" {...framed(url.pathname)}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content={themeColors.light} />
        {inGeist.test(url.pathname) ? <link rel="preload" href={sans} as="font" type="font/woff2" crossorigin="anonymous" /> : null}
        <script>{appearance}</script>
        <Head>
          <title>{site.name}</title>
          <meta name="description" content={site.description} />
          <link rel="canonical" href={url.href} />
          <meta property="og:type" content="website" />
          <meta property="og:locale" content="en_US" />
          <meta property="og:site_name" content={site.name} />
          <meta property="og:url" content={url.href} />
          <meta property="og:title" content={site.name} />
          <meta property="og:description" content={site.description} />
          <meta property="og:image" content={`${site.url}/og/site.png`} />
          <meta property="og:image:width" content="1200" />
          <meta property="og:image:height" content="630" />
          <meta name="twitter:card" content="summary_large_image" />
        </Head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="alternate" type="application/rss+xml" title={`${site.name} Changelog`} href={`${site.url}/rss.xml`} />
      </head>
      <body class="overscroll-none antialiased">
        {alone.test(url.pathname) ? (
          <TooltipProvider>{children}</TooltipProvider>
        ) : (
          <div data-slot="layout" class={["relative z-10 flex min-h-svh flex-col bg-background", designer.test(url.pathname) && "h-svh overflow-hidden"]}>
            <Header path={url.pathname} designer={designer.test(url.pathname)} />
            <main class={["flex min-h-0 flex-1 flex-col", !styledByPage.test(url.pathname) && "style-nova"]}>
              <TooltipProvider>{children}</TooltipProvider>
            </main>
            {designer.test(url.pathname) || docs.test(url.pathname) ? null : <Footer soft={soft.test(url.pathname)} />}
          </div>
        )}
        {withSonner.test(url.pathname) && (
          <div data-slot="toasters">
            <Sonner position="top-center" load="idle" />
          </div>
        )}
        {withToasts.test(url.pathname) && (
          <div data-slot="toasters" class={!url.pathname.startsWith("/preview/") && plain.class}>
            <Toaster load="idle" />
          </div>
        )}
      </body>
    </html>
  );
}
