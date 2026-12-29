import type { Children } from "statosphere";
import { Slider, type SliderProps } from "@statosphere/ui/slider";
import { Form } from "../form";
import { record } from "../record";

type Value = number | readonly number[];

function Watched({
  start,
  cancelAfter = -1,
  min = 0,
  max = 100,
  step = 1,
  largeStep = 10,
  minSteps = 0,
  orientation = "horizontal",
  align = "center",
  collision = "push",
  label = "Value",
}: {
  start: Value;
  cancelAfter?: number;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  minSteps?: number;
  orientation?: "horizontal" | "vertical";
  align?: "center" | "edge";
  collision?: "push" | "swap" | "none";
  label?: string;
}) {
  let count = $state(0);
  return (
    <Slider
      aria-label={label}
      data-testid="root"
      class="data-horizontal:w-25 data-vertical:h-40"
      defaultValue={start}
      min={min}
      max={max}
      step={step}
      largeStep={largeStep}
      minStepsBetweenValues={minSteps}
      orientation={orientation}
      thumbAlignment={align}
      thumbCollisionBehavior={collision}
      onValueChange={(value, event, index) => {
        record("change", value, event.type, index);
        count += 1;
        if (cancelAfter >= 0 && count > cancelAfter) event.preventDefault();
      }}
      onValueCommitted={(value, event) => record("commit", value, event.type)}
    />
  );
}

function Held({ value, min = 0, max = 100 }: { value: Value; min?: number; max?: number }) {
  return (
    <Slider
      aria-label="Value"
      data-testid="root"
      name="held"
      class="data-horizontal:w-25"
      value={value}
      min={min}
      max={max}
      thumbAlignment="center"
      onValueChange={(next, event, index) => record("change", next, event.type, index, (event.target as HTMLInputElement).name)}
      onValueCommitted={(next, event) => record("commit", next, event.type)}
    />
  );
}

const Plain100 = (props: SliderProps) => <Slider data-testid="root" class="data-horizontal:w-25" thumbAlignment="center" {...props} />;

export const Single = () => <Watched start={50} />;
export const Zero = () => <Watched start={0} />;
export const Twenty = () => <Watched start={20} />;
export const Forty = () => <Watched start={40} />;
export const Full = () => <Watched start={100} />;
export const Ninety = () => <Watched start={90} />;
export const ThirtyByTen = () => <Watched start={30} step={10} />;
export const Range = () => <Watched start={[20, 80]} />;
export const Close = () => <Watched start={[20, 30]} />;
export const Pair = () => <Watched start={[10, 20]} />;
export const Even = () => <Watched start={[50, 50]} />;
export const Three = () => <Watched start={[10, 40, 60]} />;
export const Named2 = () => <Watched start={[44, 50]} />;
export const CancelAll = () => <Watched start={50} cancelAfter={0} />;
export const CancelSecond = () => <Watched start={0} cancelAfter={1} />;
export const CancelLater = () => <Watched start={20} cancelAfter={1} />;
export const CancelLaterRange = () => <Watched start={[20, 80]} cancelAfter={1} />;
export const MinSteps = () => <Watched start={[44, 50]} step={2} minSteps={2} />;
export const Vertical = () => <Watched start={20} orientation="vertical" />;
export const Tenths = () => <Watched start={0.2} max={1} step={0.1} />;
export const Tiny = () => <Watched start={0.00000002} max={0.0000001} step={0.00000001} />;
export const TinyNegative = () => <Watched start={-0.00000002} min={-0.0000001} max={0} step={0.00000001} />;
export const Exact = () => <Watched start={50} min={-100} step={0.00000001} />;
export const Bounded = () => <Watched start={50} min={40} max={60} />;
export const OddMax = () => <Watched start={90} min={6} max={108} step={10} />;
export const Hundreds = () => <Watched start={100} step={100} max={200} />;
export const NearMin = () => <Watched start={1} />;
export const None = () => <Watched start={[20, 40]} collision="none" />;
export const Push = () => <Watched start={[20, 40]} collision="push" />;
export const Swap = () => <Watched start={[20, 40]} collision="swap" />;
export const SwapSteps = () => <Watched start={[20, 40, 60]} minSteps={10} collision="swap" />;
export const Edge = () => <Watched start={30} align="edge" />;
export const EdgeRange = () => <Watched start={[30, 70]} align="edge" />;
export const Labelled = () => <Plain100 defaultValue={30} aria-labelledby="labelId" />;
export const Described = () => <Plain100 defaultValue={50} aria-label="Test" aria-describedby="note" />;
export const Disabled = () => <Plain100 defaultValue={21} disabled />;
export const VerticalPlain = () => <Plain100 orientation="vertical" />;
export const Money = () => <Plain100 defaultValue={50} format={{ style: "currency", currency: "USD" }} />;
export const MoneyRange = () => <Plain100 defaultValue={[50, 75]} format={{ style: "currency", currency: "USD" }} />;
export const German = () => <Plain100 value={70.51} step={0.01} locale="de-DE" format={{ style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 }} />;
export const GermanRange = () => <Plain100 value={[24.8, 70.51]} step={0.01} locale="de-DE" format={{ style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 }} />;
export const Max = () => <Plain100 defaultValue={150} step={100} max={750} />;
export const Min = () => <Plain100 defaultValue={150} step={100} min={150} max={200} />;
export const Without = () => <Plain100 min={10} max={90} />;
export const Exacts = () => (
  <div>
    <Plain100 value={51.1} min={-100} step={0.00000001} />
    <Plain100 value={0.00000005} min={-100} step={0.00000001} />
    <Plain100 value={1e-7} min={-100} step={0.00000001} />
  </div>
);
export const HeldZero = () => <Held value={0} />;
export const HeldThree = () => <Held value={3} />;
export const HeldOutside = () => <Held value={[19, 41]} min={20} max={40} />;
export const HeldUnsorted = () => <Held value={[2, 1]} max={5} />;
export const Rtl = () => (
  <div dir="rtl">
    <Watched start={30} />
  </div>
);

export function Disabling() {
  let off = $state(false);
  return (
    <div>
      <Slider data-testid="root" class="data-horizontal:w-25" thumbAlignment="center" defaultValue={0} disabled={off} onValueCommitted={(value) => record("commit", value)} />
      <div class="h-20" />
      <button type="button" onClick={() => (off = true)}>
        Disable
      </button>
    </div>
  );
}

export function Correcting() {
  let value = $state(5.4698);
  return <Slider aria-label="Value" value={value} onValueChange={(next) => (value = next as number)} min={0} max={10} step={1} />;
}

export function Moved() {
  let value = $state(20);
  let pair = $state<readonly number[]>([20, 50]);
  return (
    <div class="grid gap-6">
      <button type="button" onClick={() => (value = 55)}>
        middle
      </button>
      <button type="button" onClick={() => (value = 119.9)}>
        max
      </button>
      <button type="button" onClick={() => (value = -7.31)}>
        min
      </button>
      <button type="button" onClick={() => (pair = [33, 72])}>
        pair
      </button>
      <Slider data-testid="one" class="data-horizontal:w-25" thumbAlignment="center" value={value} onValueChange={(next) => (value = next as number)} />
      <Slider data-testid="two" class="data-horizontal:w-25" thumbAlignment="center" value={pair} onValueChange={(next) => (pair = next as number[])} />
    </div>
  );
}

export function Hidden() {
  let shown = $state(false);
  return (
    <div>
      <button type="button" onClick={() => (shown = true)}>
        show
      </button>
      <div hidden={!shown}>
        <Watched start={30} align="edge" />
        <div class="h-10" />
        <Watched start={[30, 70]} align="edge" />
      </div>
    </div>
  );
}

export function Heard() {
  return (
    <div
      data-testid="around"
      onMouseDown={(event) => record("mousedown", (event.target as HTMLElement).dataset.slot ?? (event.target as HTMLElement).className)}
      onTouchStart={(event) => record("touchstart", (event.target as HTMLElement).dataset.slot ?? (event.target as HTMLElement).className)}
    >
      <Held value={0} />
    </div>
  );
}

export function Focused() {
  return (
    <div onFocusIn={(event) => record("focus", (event.target as HTMLInputElement).value)} onFocusOut={(event) => record("blur", (event.target as HTMLInputElement).value)}>
      <Slider data-testid="root" class="data-horizontal:w-25" thumbAlignment="center" defaultValue={[50, 70]} />
    </div>
  );
}

export const InForm = () => (
  <Form>
    <Plain100 aria-label="Value" name="field" defaultValue={50} />
  </Form>
);
export const InFormRange = () => (
  <Form>
    <Plain100 aria-label="Value" name="field" defaultValue={[25, 75]} />
  </Form>
);
export const ExternalForm = () => (
  <Form id="outside" external>
    <Plain100 aria-label="Value" name="field" form="outside" defaultValue={50} />
  </Form>
);

const Before = ({ label, children }: { label: string; children?: Children }) => (
  <section>
    <button type="button">{`before ${label}`}</button>
    {children}
  </section>
);

const Keys = ({ dir, orientation }: { dir: "ltr" | "rtl"; orientation: "horizontal" | "vertical" }) => (
  <div dir={dir}>
    <Before label="plain">
      <Watched label="plain" orientation={orientation} start={20} />
    </Before>
    <Before label="large">
      <Watched label="large" orientation={orientation} start={20} largeStep={10} />
    </Before>
    <Before label="low">
      <Watched label="low" orientation={orientation} start={20} largeStep={10} min={15} />
    </Before>
    <Before label="high">
      <Watched label="high" orientation={orientation} start={20} largeStep={10} max={21} />
    </Before>
    <Before label="tenths">
      <Watched label="tenths" orientation={orientation} start={0.2} max={1} step={0.1} />
    </Before>
    <Before label="end">
      <Watched label="end" orientation={orientation} start={20} max={77} />
    </Before>
    <Before label="home">
      <Watched label="home" orientation={orientation} start={20} min={17} />
    </Before>
    <Before label="page">
      <Watched label="page" orientation={orientation} start={20} largeStep={5} />
    </Before>
    <Before label="grid">
      <Watched label="grid" orientation={orientation} start={20} largeStep={5} step={2} />
    </Before>
    <Before label="page-high">
      <Watched label="page-high" orientation={orientation} start={20} largeStep={5} max={21} />
    </Before>
    <Before label="page-low">
      <Watched label="page-low" orientation={orientation} start={20} largeStep={5} min={17} />
    </Before>
    <Before label="range-end">
      <Watched label="range-end" start={[20, 50]} max={77} />
    </Before>
    <Before label="range-home">
      <Watched label="range-home" start={[20, 50]} min={7} />
    </Before>
  </div>
);
export const Keys_ltr_horizontal = () => <Keys dir="ltr" orientation="horizontal" />;
export const Keys_ltr_vertical = () => <Keys dir="ltr" orientation="vertical" />;
export const Keys_rtl_horizontal = () => <Keys dir="rtl" orientation="horizontal" />;
export const Keys_rtl_vertical = () => <Keys dir="rtl" orientation="vertical" />;

export const Forwards = () => <Slider defaultValue={50} lang="fr" data-foobar="given" data-testid="root" style={{ color: "green" }} class="test-class" />;
export const Overlapping = () => <Watched start={[25, 30]} />;
export const BothMax = () => <Watched start={[100, 100]} />;
export const ThirtyForty = () => <Watched start={[30, 40]} />;
export const Shadow = () => <Held value={3} />;
