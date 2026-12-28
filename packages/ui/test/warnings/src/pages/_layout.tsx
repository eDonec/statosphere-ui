import { Head, type LayoutProps } from "statosphere";

export default function Root({ children }: LayoutProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <Head />
      </head>
      <body>{children}</body>
    </html>
  );
}
