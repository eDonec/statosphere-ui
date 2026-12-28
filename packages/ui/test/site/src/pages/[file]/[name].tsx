import type { PageProps } from "statosphere";
import { cases } from "../../cases";

export const paths = () => Object.entries(cases).flatMap(([file, group]) => Object.keys(group).map((name) => ({ params: { file, name }, props: { file, name } })));

export default function CasePage({ props }: PageProps<typeof paths>) {
  const Case = cases[props.file]![props.name]!;
  return (
    <main class="p-10">
      <Case />
    </main>
  );
}
