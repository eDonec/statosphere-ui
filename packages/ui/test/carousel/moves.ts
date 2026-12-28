import type { CarouselEngine } from "../../src/lib/carousel.ts";

export const scrollToLocationInstant = (engine: CarouselEngine, location: number) => {
  engine.target.set(location);
  engine.scrollBody.useDuration(0);
  engine.animation.update();
  engine.animation.render(1);
};

export const setLocationOutOfBounds = (engine: CarouselEngine, location: number) => {
  engine.offsetLocation.set(location);
  engine.location.set(location);
  engine.target.set(location);
};
