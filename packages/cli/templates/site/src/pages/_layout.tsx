import type { LayoutProps } from "statosphere";
import { ThemeToggle } from "../components/theme-toggle";
import "../styles.css";

export default function RootLayout({ children }: LayoutProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" />
      </head>
      <body>
        {children}
        <ThemeToggle />
      </body>
    </html>
  );
}
