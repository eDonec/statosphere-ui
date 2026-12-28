export const Picture = ({ name, label, height }: { name: string; label: string; height: number }) => (
  <div class="md:hidden">
    <img src={`/examples/${name}-light.png`} width={1280} height={height} alt={label} class="block dark:hidden" />
    <img src={`/examples/${name}-dark.png`} width={1280} height={height} alt={label} class="hidden dark:block" />
  </div>
);
