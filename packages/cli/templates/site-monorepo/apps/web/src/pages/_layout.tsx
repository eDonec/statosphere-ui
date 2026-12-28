import type { LayoutProps } from "statosphere";
import themeHotkey from "../theme/hotkey.client";
import { themeScript } from "../theme/script";
import "@workspace/ui/globals.css";

export default function RootLayout({ children }: LayoutProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" />
        <script>{themeScript}</script>
      </head>
      <body use={themeHotkey}>{children}</body>
    </html>
  );
}
