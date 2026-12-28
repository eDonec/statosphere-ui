import { Slider } from "@statosphere/ui/slider";

export default function Page() {
  return (
    <main>
      <Slider name="price" defaultValue={[20, 80]} />
      <Slider orientation="vertical" defaultValue={50} />
    </main>
  );
}
