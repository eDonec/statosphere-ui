import { Card, CardContent } from "@statosphere/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@statosphere/ui/carousel";

export default function CarouselDApiDemo() {
  let current = $state(0);
  let count = $state(0);

  function follow(api: CarouselApi) {
    count = api.scrollSnapList().length;
    current = api.selectedScrollSnap() + 1;
    api.on("select", () => (current = api.selectedScrollSnap() + 1));
  }

  return (
    <div class="mx-auto max-w-[10rem] sm:max-w-xs">
      <Carousel onApi={follow} class="w-full max-w-xs">
        <CarouselContent>
          {Array.from({ length: 5 }, (_, index) => (
            <CarouselItem>
              <Card class="m-px">
                <CardContent class="flex aspect-square items-center justify-center p-6">
                  <span class="text-4xl font-semibold">{index + 1}</span>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <div class="py-2 text-center text-sm text-muted-foreground">
        Slide {current} of {count}
      </div>
    </div>
  );
}
