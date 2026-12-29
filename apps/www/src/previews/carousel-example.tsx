import {
  Example,
  ExampleWrapper,
} from "./example";
import { Card, CardContent } from "@statosphere/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@statosphere/ui/carousel";

export default function CarouselExample() {
  return (
    <ExampleWrapper class="lg:grid-cols-1">
      <CarouselBasic />
      <CarouselMultiple />
      <CarouselWithGap />
    </ExampleWrapper>
  );
}

function CarouselBasic() {
  return (
    <Example title="Basic">
      <Carousel class="mx-auto max-w-xs sm:max-w-sm">
        <CarouselContent>
          {Array.from({ length: 5 }).map((_, index) => (
            <CarouselItem>
              <div class="p-1 style-luma:p-2.5">
                <Card>
                  <CardContent class="flex aspect-square items-center justify-center p-6">
                    <span class="text-4xl font-semibold">{index + 1}</span>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious class="hidden sm:inline-flex" />
        <CarouselNext class="hidden sm:inline-flex" />
      </Carousel>
    </Example>
  );
}

function CarouselMultiple() {
  return (
    <Example title="Multiple">
      <Carousel
        class="mx-auto max-w-xs sm:max-w-sm"
        opts={{
          align: "start",
        }}
      >
        <CarouselContent>
          {Array.from({ length: 5 }).map((_, index) => (
            <CarouselItem class="sm:basis-1/2 lg:basis-1/3">
              <div class="p-1 style-luma:p-2.5">
                <Card>
                  <CardContent class="flex aspect-square items-center justify-center p-6">
                    <span class="text-3xl font-semibold">{index + 1}</span>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious class="hidden sm:inline-flex" />
        <CarouselNext class="hidden sm:inline-flex" />
      </Carousel>
    </Example>
  );
}

function CarouselWithGap() {
  return (
    <Example title="With Gap">
      <Carousel class="mx-auto max-w-xs sm:max-w-sm">
        <CarouselContent class="-ml-1">
          {Array.from({ length: 5 }).map((_, index) => (
            <CarouselItem class="pl-1 md:basis-1/2">
              <div class="p-1 style-luma:p-2.5">
                <Card>
                  <CardContent class="flex aspect-square items-center justify-center p-6">
                    <span class="text-2xl font-semibold">{index + 1}</span>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious class="hidden sm:inline-flex" />
        <CarouselNext class="hidden sm:inline-flex" />
      </Carousel>
    </Example>
  );
}
