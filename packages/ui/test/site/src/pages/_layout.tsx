import { Head, type LayoutProps } from "statosphere";
import "../styles.css";

export default function Root({ children }: LayoutProps) {
  return (
    <html lang="en" class="style-nova">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Head>
          <title>Cases</title>
        </Head>
      </head>
      <body>{children}</body>
    </html>
  );
}
