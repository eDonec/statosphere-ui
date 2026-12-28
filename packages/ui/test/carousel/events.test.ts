import assert from "node:assert/strict";
import { describe, mock, test } from "node:test";
import { createCarousel } from "../../src/lib/carousel.ts";
import { mockTestElements } from "./dom.ts";
import { FIXTURE_EVENTS } from "./fixtures/events.ts";

describe("Events", () => {
  const carousel = createCarousel(mockTestElements(FIXTURE_EVENTS));

  describe("Events added with on():", () => {
    test("Calls the provided callback when its associated event are emitted", () => {
      const callback = mock.fn();

      carousel.on("select", callback);
      carousel.scrollNext();
      assert.equal(callback.mock.callCount(), 1);

      carousel.on("reInit", callback);
      carousel.reInit();
      assert.equal(callback.mock.callCount(), 2);
    });

    test("Calls all callbacks associated with a specific event", () => {
      const callback1 = mock.fn();
      const callback2 = mock.fn();

      carousel.on("select", callback1);
      carousel.on("select", callback2);
      carousel.scrollNext();
      assert.equal(callback1.mock.callCount(), 1);
      assert.equal(callback2.mock.callCount(), 1);
    });

    test("Calls the provided callback when emit() is triggered by the user", () => {
      const callback = mock.fn();

      carousel.on("select", callback);
      carousel.emit("select");
      assert.equal(callback.mock.callCount(), 1);
    });

    test("Will NOT fire a callback when a different event is emitted", () => {
      const callback = mock.fn();

      carousel.on("reInit", callback);
      carousel.scrollNext();
      assert.equal(callback.mock.callCount(), 0);
    });

    test("Will NOT fire a callback anymore when it has been removed with off()", () => {
      const callback = mock.fn();

      carousel.on("select", callback);
      carousel.scrollNext();
      assert.equal(callback.mock.callCount(), 1);

      carousel.off("select", callback);
      carousel.scrollNext();
      assert.equal(callback.mock.callCount(), 1);
    });

    test("Will NOT fire any callback anymore when event store is destroyed", () => {
      const callback = mock.fn();

      carousel.on("select", callback);
      carousel.on("scroll", callback);
      carousel.destroy();
      carousel.emit("select");
      carousel.emit("scroll");
      assert.equal(callback.mock.callCount(), 0);
    });
  });
});
