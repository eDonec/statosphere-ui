import assert from "node:assert/strict";
import { beforeEach, describe, mock, test } from "node:test";
import { type CarouselApi, type CarouselPlugin, createCarousel } from "../../src/lib/carousel.ts";
import { mockTestElements } from "./dom.ts";
import { FIXTURE_PLUGINS } from "./fixtures/plugins.ts";

const PLUGIN_ONE = {
  name: "plugin-one",
  init: mock.fn(),
  destroy: mock.fn(),
  options: { active: true, breakpoints: {} }
} satisfies CarouselPlugin;

const PLUGIN_TWO = {
  name: "plugin-two",
  init: mock.fn(),
  destroy: mock.fn(),
  options: { active: true, breakpoints: {} }
} satisfies CarouselPlugin;

describe("Plugins", () => {
  let carousel: CarouselApi;

  beforeEach(() => {
    for (const plugin of [PLUGIN_ONE, PLUGIN_TWO]) {
      plugin.init.mock.resetCalls();
      plugin.destroy.mock.resetCalls();
    }
    carousel = createCarousel(mockTestElements(FIXTURE_PLUGINS), {}, [
      PLUGIN_ONE,
      PLUGIN_TWO
    ]);
  });

  test("Are initialized when the carousel is initialized with the constructor", () => {
    assert.equal(PLUGIN_ONE.init.mock.callCount(), 1);
    assert.equal(PLUGIN_TWO.init.mock.callCount(), 1);
  });

  test("Are destroyed and initalized again when the carousel reInit() method is called", () => {
    carousel.reInit();
    assert.equal(PLUGIN_ONE.destroy.mock.callCount(), 1);
    assert.equal(PLUGIN_TWO.destroy.mock.callCount(), 1);
    assert.equal(PLUGIN_ONE.init.mock.callCount(), 2);
    assert.equal(PLUGIN_TWO.init.mock.callCount(), 2);
  });

  test("Are destroyed when the carousel is destroyed", () => {
    carousel.destroy();
    assert.equal(PLUGIN_ONE.destroy.mock.callCount(), 1);
    assert.equal(PLUGIN_TWO.destroy.mock.callCount(), 1);
  });

  test("API:s are exposed when the plugins() method is called", () => {
    assert.deepEqual(carousel.plugins()[PLUGIN_ONE.name], PLUGIN_ONE);
    assert.deepEqual(carousel.plugins()[PLUGIN_TWO.name], PLUGIN_TWO);
  });
});
