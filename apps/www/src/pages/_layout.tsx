import { Head, type LayoutProps } from "statosphere";
import "../styles.css";

export default function Root({ children, url }: LayoutProps) {
  return (
    <html lang="en" class="style-nova" data-slot="site">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Head>
          <title>StatoSphere UI</title>
          <link rel="canonical" href={url.href} />
        </Head>
      </head>
      <body>{children}</body>
    </html>
  );
}
