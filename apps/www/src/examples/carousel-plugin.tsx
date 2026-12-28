import autoplay from "@statosphere/ui/behaviours/carousel-autoplay";
import { Card, CardContent } from "@statosphere/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@statosphere/ui/carousel";

export default function CarouselPlugin() {
  let api = $state<CarouselApi | null>(null);

  return (
    <Carousel
      plugins={[autoplay.with({ delay: 2000, stopOnInteraction: true })]}
      onApi={(next) => (api = next)}
      class="w-full max-w-[10rem] sm:max-w-xs"
      onMouseEnter={() => api?.plugins().autoplay?.stop()}
      onMouseLeave={() => api?.plugins().autoplay?.reset()}
    >
      <CarouselContent>
        {Array.from({ length: 5 }, (_, index) => (
          <CarouselItem>
            <div class="p-1">
              <Card>
                <CardContent class="flex aspect-square items-center justify-center p-6">
                  <span class="text-4xl font-semibold">{index + 1}</span>
                </CardContent>
              </Card>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
}
