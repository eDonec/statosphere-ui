type Doing = "idle" | "listening" | "processing";

const wide = 3;
const step = wide + 2;
const lowest = 4;
const kept = 120;
const fade = 24;
const every = 30;

const within = (value: number): number => Math.max(0.05, Math.min(1, value));

const wave = (count: number, time: number, centred: boolean): number[] =>
  Array.from({ length: count }, (_, index) => {
    const half = centred ? Math.floor(count / 2) : count / 2;
    const place = (index - half) / half;
    const [a, b, c] = centred ? [place * 3, place * 2, place] : [index * 0.15, index * 0.1, index * 0.05];
    const sum = Math.sin(time * 1.5 + a) * 0.25 + Math.sin(time * 0.8 - b) * 0.2 + Math.cos(time * 2 + c) * 0.15;
    return (0.2 + sum) * (1 - Math.abs(place) * 0.4);
  });

const listen = async (signal: AbortSignal): Promise<AnalyserNode | undefined> => {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).catch(() => null);
  if (!stream) return;
  const stop = () => {
    for (const track of stream.getTracks()) track.stop();
  };
  if (signal.aborted) return void stop();
  const audio = new AudioContext();
  const analyser = audio.createAnalyser();
  analyser.fftSize = 256;
  audio.createMediaStreamSource(stream).connect(analyser);
  signal.addEventListener("abort", () => {
    stop();
    void audio.close();
  });
  return analyser;
};

export default (canvas: HTMLCanvasElement) => {
  const pen = canvas.getContext("2d")!;
  let width = 0;
  let height = 0;
  let edges: CanvasGradient;
  let doing: Doing = "idle";
  let scrolling = false;
  let bars: number[] = [];
  let last: number[] = [];
  let time = 0;
  let blend = 0;
  let fading = 0;
  let heard = 0;
  let analyser: AnalyserNode | undefined;
  let microphone: AbortController | undefined;
  let frame = 0;

  const hear = (now: number) => {
    if (!analyser || now - heard <= every) return;
    heard = now;
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);
    const voice = data.slice(Math.floor(data.length * 0.05), Math.floor(data.length * 0.4));
    if (scrolling) {
      const mean = voice.reduce((sum, value) => sum + value, 0) / voice.length;
      bars = [...bars, within(mean / 255)].slice(-kept);
    } else {
      const half = Math.floor(width / step / 2);
      const side = Array.from({ length: half }, (_, index) => within(voice[Math.floor((index / half) * voice.length)]! / 255));
      bars = [...side.toReversed(), ...side];
    }
    last = bars;
  };

  const process = () => {
    time += 0.03;
    blend = Math.min(1, blend + 0.02);
    const count = Math.floor(width / step);
    bars = wave(count, time, !scrolling).map((value, index) => {
      if (last.length === 0 || blend === 1) return within(value);
      const before = last[scrolling ? Math.floor((index / count) * last.length) : Math.min(index, last.length - 1)] ?? 0;
      return within(before * (1 - blend) + value * blend);
    });
  };

  const settle = () => {
    fading += 0.03;
    bars = fading < 1 ? bars.map((value) => value * (1 - fading)) : [];
  };

  const paint = () => {
    pen.clearRect(0, 0, width, height);
    pen.fillStyle = "gray";
    for (let index = 0; index < Math.min(bars.length, Math.floor(width / step)); index++) {
      const value = bars[scrolling ? bars.length - 1 - index : index] || 0.1;
      const tall = Math.max(lowest, value * height * 0.8);
      pen.globalAlpha = 0.4 + value * 0.6;
      pen.beginPath();
      pen.roundRect(scrolling ? width - (index + 1) * step : index * step, (height - tall) / 2, wide, tall, wide / 2);
      pen.fill();
    }
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = "destination-out";
    pen.fillStyle = edges;
    pen.fillRect(0, 0, width, height);
    pen.globalCompositeOperation = "source-over";
  };

  const run = (now: number) => {
    frame = 0;
    if (doing === "listening") hear(now);
    else if (doing === "processing") process();
    else settle();
    paint();
    if (doing !== "idle" || bars.length > 0) frame = requestAnimationFrame(run);
  };
  const start = () => {
    if (width > 0) frame ||= requestAnimationFrame(run);
  };

  const follow = () => {
    const next = canvas.dataset.doing as Doing;
    const scrolls = canvas.dataset.mode === "scrolling";
    if (scrolls !== scrolling) bars = [];
    scrolling = scrolls;
    if (next !== doing) {
      microphone?.abort();
      microphone = analyser = undefined;
      blend = fading = 0;
      if (next === "listening") {
        bars = [];
        const opened = (microphone = new AbortController());
        void listen(opened.signal).then((found) => {
          if (!opened.signal.aborted) analyser = found;
        });
      }
    }
    doing = next;
    start();
  };

  const size = new ResizeObserver(([entry]) => {
    ({ width, height } = entry!.contentRect);
    canvas.width = width * devicePixelRatio;
    canvas.height = height * devicePixelRatio;
    if (width === 0) return;
    pen.scale(devicePixelRatio, devicePixelRatio);
    const part = Math.min(0.3, fade / width);
    edges = pen.createLinearGradient(0, 0, width, 0);
    for (const [place, alpha] of [[0, 1], [part, 0], [1 - part, 0], [1, 1]] as const) edges.addColorStop(place, `rgba(255,255,255,${alpha})`);
    start();
  });
  const changes = new MutationObserver(follow);
  size.observe(canvas);
  changes.observe(canvas, { attributeFilter: ["data-doing", "data-mode"] });
  follow();

  return () => {
    size.disconnect();
    changes.disconnect();
    microphone?.abort();
    cancelAnimationFrame(frame);
  };
};
