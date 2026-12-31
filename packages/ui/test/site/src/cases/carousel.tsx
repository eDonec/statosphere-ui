import autoplay from "@statosphere/ui/behaviours/carousel-autoplay";
import { Carousel, type CarouselApi, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselProps } from "@statosphere/ui/carousel";
import { record } from "../record";

const Slides = ({ content, children, ...props }: CarouselProps & { content?: string }) => (
  <div style="padding:60px">
    <Carousel style="width:300px" {...props}>
      <CarouselContent class={content}>
        {[1, 2, 3, 4, 5].map((number) => (
          <CarouselItem>
            <div style="height:120px">
              <a href={`#${number}`}>Slide {number}</a>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      {children}
    </Carousel>
  </div>
);

export const Basic = () => <Slides />;
export const Loop = () => <Slides opts={{ loop: true }} />;
export const Vertical = () => <Slides orientation="vertical" content="h-[136px]" />;
export const Rtl = () => (
  <div dir="rtl">
    <Slides opts={{ direction: "rtl" }} />
  </div>
);
const follow = (made: CarouselApi) => made.on("select", () => record("select", made.selectedScrollSnap() + 1));

export function Held() {
  return (
    <div>
      <Slides onApi={(made: CarouselApi) => record("api", made)} />
    </div>
  );
}

export function Autoplay() {
  return (
    <div>
      <Slides onApi={follow} plugins={[autoplay.with({ delay: 1000 })]} />
    </div>
  );
}

export function AutoplayGoesOn() {
  return (
    <div>
      <Slides opts={{ loop: true }} onApi={follow} plugins={[autoplay.with({ delay: 1000, stopOnInteraction: false })]} />
    </div>
  );
}

export function Api() {
  let current = $state(0);
  let api = $state<CarouselApi | null>(null);
  return (
    <div>
      <Slides
        onApi={(made) => {
          api = made;
          current = made.selectedScrollSnap() + 1;
          made.on("select", () => {
            current = made.selectedScrollSnap() + 1;
            record("select", current);
          });
        }}
      />
      <p role="status">{current}</p>
      <button type="button" onClick={() => api?.scrollTo(3)}>
        Fourth
      </button>
    </div>
  );
}
