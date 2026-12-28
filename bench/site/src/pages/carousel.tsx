import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@statosphere/ui/carousel";

export default function Page() {
  return (
    <Carousel opts={{ loop: true }}>
      <CarouselContent>
        <CarouselItem>One</CarouselItem>
        <CarouselItem>Two</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
}
