import { Head, type LayoutProps } from "statosphere";
import { inline } from "../../create/inline";

export default async function Preview({ children, url }: LayoutProps) {
  const script = await inline(url.pathname.startsWith("/preview/typeset/") ? "src/typeset/frame.ts" : "src/create/frame.ts");
  return (
    <>
      <Head>
        <meta name="robots" content="noindex" />
        <link rel="stylesheet" href="/preview/styles.css" />
        <link rel="stylesheet" href="/preview/themes.css" />
        <script>{script}</script>
      </Head>
      {children}
    </>
  );
}
