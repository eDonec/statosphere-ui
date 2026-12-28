import { DirectionProvider } from "@statosphere/ui/direction";

export default function Page() {
  return (
    <main>
      <DirectionProvider direction="rtl">Text</DirectionProvider>
    </main>
  );
}
