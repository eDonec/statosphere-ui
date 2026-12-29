type Doing = "connecting" | "listening" | "speaking";

const lowest = 15;
const highest = 90;
const quiet = 0.2;
const every = 50;

const rhythm: Record<Doing, (count: number) => { beat: number; steps: number[][] }> = {
  connecting: (count) => ({ beat: 2000 / count, steps: Array.from({ length: count }, (_, at) => [at, count - 1 - at]) }),
  listening: (count) => ({ beat: 500, steps: [[Math.floor(count / 2)], []] }),
  speaking: (count) => ({ beat: 1000, steps: [Array.from({ length: count }, (_, at) => at)] }),
};

export default (root: HTMLElement) => {
  const bars = [...root.children] as HTMLElement[];
  let volumes = bars.map(() => quiet);
  let frame = 0;

  const draw = (next: number[]) => {
    volumes = next;
    for (const [at, bar] of bars.entries()) bar.style.height = `${Math.min(highest, Math.max(lowest, next[at]! * 100 + 5))}%`;
  };

  const follow = () => {
    cancelAnimationFrame(frame);
    const doing = root.dataset.doing as Doing;
    const { beat, steps } = rhythm[doing](bars.length);
    const start = performance.now();
    let drawn = 0;
    let lit = -1;
    if (doing === "connecting") draw(bars.map(() => quiet));
    const run = (now: number) => {
      const step = Math.max(0, Math.floor((now - start) / beat)) % steps.length;
      if (step !== lit) {
        lit = step;
        for (const [at, bar] of bars.entries()) bar.dataset.highlighted = `${steps[step]!.includes(at)}`;
      }
      if (doing !== "connecting" && now - drawn >= every) {
        drawn = now;
        const time = (now - start) / 1000;
        const next = bars.map((_, at) => Math.max(0.1, Math.min(1, Math.sin(time * 2 + at * 0.5) * 0.3 + 0.5 + Math.random() * 0.2)));
        if (next.some((volume, at) => Math.abs(volume - volumes[at]!) > 0.05)) draw(next);
      }
      frame = requestAnimationFrame(run);
    };
    run(start);
  };

  const changes = new MutationObserver(follow);
  changes.observe(root, { attributeFilter: ["data-doing"] });
  follow();
  return () => {
    changes.disconnect();
    cancelAnimationFrame(frame);
  };
};
