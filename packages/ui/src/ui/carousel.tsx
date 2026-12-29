import type { Props } from "../lib/props";
import type {} from "../lib/carousel-plugin";
import { Icon } from "../icons/icon";
import { type CarouselApi, type CarouselOptions, openCarousel } from "../lib/carousel";
import { cn } from "../lib/cn";
import { Button, type ButtonProps } from "./button";

export type { CarouselApi, CarouselOptions };

type Orientation = "horizontal" | "vertical";
type Plain<T> = Extract<T, string | number | boolean | null | number[]>;
type Settings = Omit<CarouselOptions, "axis" | "breakpoints">;
type Serial<T> = { [Name in keyof T]?: Plain<T[Name]> };
type Opts = Serial<Settings> & { breakpoints?: Record<string, Serial<Omit<Settings, "inViewThreshold">> & { inViewThreshold?: number }> };
type Plugin = NonNullable<JSX.IntrinsicElements["span"]["use"]>;

export const CarouselContext = $context.live<{ api: CarouselApi | null; canScrollPrev: boolean; canScrollNext: boolean }>();
export const CarouselOrientation = $context<Orientation>("horizontal");

export type CarouselProps = Props<"div"> & {
  opts?: Opts;
  plugins?: readonly Plugin[];
  orientation?: Orientation;
  onApi?: (api: CarouselApi) => void;
};

export function Carousel({ orientation = "horizontal", opts = {}, plugins = [], onApi, class: look, children, ...props }: CarouselProps) {
  let api = $state<CarouselApi | null>(null);
  let canScrollPrev = $state(false);
  let canScrollNext = $state(false);
  const root = $ref<HTMLDivElement>();

  $effect(() => {
    const made = openCarousel(root.querySelector("[data-slot=carousel-content]") as HTMLElement, { ...opts, axis: orientation === "horizontal" ? "x" : "y" });
    const follow = () => {
      canScrollPrev = made.canScrollPrev();
      canScrollNext = made.canScrollNext();
    };
    api = made;
    follow();
    made.on("reInit", follow).on("select", follow);
    onApi?.(made);
    return () => made.destroy();
  });

  return (
    <div
      onKeyDownCapture={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        if (event.key === "ArrowLeft") api?.scrollPrev();
        else api?.scrollNext();
      }}
      class={cn("relative", look)}
      role="region"
      aria-roledescription="carousel"
      data-slot="carousel"
      {...props}
      ref={root}
      onCarouselPlugin={(event) => api?.reInit({}, [...Object.values(api.plugins()).filter((plugin) => plugin !== undefined), event.detail])}
    >
      <CarouselOrientation.Provider value={orientation}>
        <CarouselContext.Provider value={{ api, canScrollPrev, canScrollNext }}>{children}</CarouselContext.Provider>
      </CarouselOrientation.Provider>
      {plugins.map((plugin) => (
        <span hidden use={plugin} />
      ))}
    </div>
  );
}

export function CarouselContent({ class: look, ...props }: Props<"div">) {
  const orientation = $use(CarouselOrientation);
  return (
    <div class="overflow-hidden noscript:snap-both noscript:snap-mandatory noscript:overflow-auto" data-slot="carousel-content">
      <div class={cn("flex", orientation === "horizontal" ? "-ms-4" : "-mt-4 flex-col", look)} {...props} />
    </div>
  );
}

export function CarouselItem({ class: look, ...props }: Props<"div">) {
  const orientation = $use(CarouselOrientation);
  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-item"
      class={cn("min-w-0 shrink-0 grow-0 basis-full noscript:snap-start", orientation === "horizontal" ? "ps-4" : "pt-4", look)}
      {...props}
    />
  );
}

export function CarouselPrevious({ class: look, variant = "outline", size = "icon-sm", disabled = null, onClick, ...props }: Omit<ButtonProps, "disabled"> & { disabled?: boolean | null }) {
  const carousel = $use(CarouselContext);
  const orientation = $use(CarouselOrientation);
  return (
    <Button
      data-slot="carousel-previous"
      variant={variant}
      size={size}
      class={cn("cn-carousel-previous absolute touch-manipulation", orientation === "horizontal" ? "inset-y-0 -start-12 my-auto" : "-top-12 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 rotate-90", look)}
      {...props}
      disabled={disabled ?? !carousel.canScrollPrev}
      onClick={(event) => (onClick ? onClick(event) : carousel.api?.scrollPrev())}
    >
      <Icon lucide="ChevronLeftIcon" tabler="IconChevronLeft" hugeicons="ArrowLeft01Icon" phosphor="CaretLeftIcon" remixicon="RiArrowLeftSLine" class="cn-rtl-flip" />
      <span class="sr-only">Previous slide</span>
    </Button>
  );
}

export function CarouselNext({ class: look, variant = "outline", size = "icon-sm", disabled = null, onClick, ...props }: Omit<ButtonProps, "disabled"> & { disabled?: boolean | null }) {
  const carousel = $use(CarouselContext);
  const orientation = $use(CarouselOrientation);
  return (
    <Button
      data-slot="carousel-next"
      variant={variant}
      size={size}
      class={cn("cn-carousel-next absolute touch-manipulation", orientation === "horizontal" ? "inset-y-0 -end-12 my-auto" : "-bottom-12 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 rotate-90", look)}
      {...props}
      disabled={disabled ?? !carousel.canScrollNext}
      onClick={(event) => (onClick ? onClick(event) : carousel.api?.scrollNext())}
    >
      <Icon lucide="ChevronRightIcon" tabler="IconChevronRight" hugeicons="ArrowRight01Icon" phosphor="CaretRightIcon" remixicon="RiArrowRightSLine" class="cn-rtl-flip" />
      <span class="sr-only">Next slide</span>
    </Button>
  );
}
