import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { render as renderHtml } from "statosphere/test";
import { type RenderProps, Slot } from "@statosphere/ui/slot";

type Component = (props: never) => JSX.Element;
type Open = (props: Record<string, unknown>) => JSX.Element;

interface Options {
  props?: Record<string, unknown>;
  wrap?: (element: JSX.Element) => JSX.Element;
  render?: boolean;
  inner?: string;
}

function Box({ class: look, ...props }: { class?: string } & Record<string, unknown>) {
  const slot = $use(Slot);
  return (
    <div {...slot?.attributes} {...props} class={[slot?.attributes.class, look]}>
      {slot?.children}
    </div>
  );
}

function Wrapper(props: Record<string, unknown>) {
  const slot = $use(Slot);
  return (
    <div data-testid="base-ui-wrapper">
      <div {...slot?.attributes} {...props} data-testid="wrapped">
        {slot?.children}
      </div>
    </div>
  );
}

const tagWith = (html: string, name: string, value: string): string => {
  const tag = new RegExp(`<[a-z]+[^>]*\\b${name}="${value}"[^>]*>`).exec(html)?.[0];
  assert.ok(tag, `No element has ${name}="${value}" in ${html}`);
  return tag;
};

const holding = (html: string, name: string): string => {
  const tag = html.match(/<[a-z]+[^>]*>/g)?.find((one) => / class="([^"]*)"/.exec(one)?.[1]?.split(" ").includes(name));
  assert.ok(tag, `No element has the class ${name} in ${html}`);
  return tag;
};

export function conformance(name: string, component: Component, { props = {}, wrap = (element) => element, render = true, inner }: Options = {}): void {
  const Part = component as unknown as Open;
  const show = async (own: Record<string, unknown>) => (await renderHtml(wrap(<Part {...props} {...own} />))).html;

  describe(name, () => {
    test("forwards custom props to the default element", async () => {
      const root = tagWith(await show({ "data-testid": "root", lang: "fr", "data-foobar": "x1" }), "data-testid", "root");
      assert.match(root, / lang="fr"/);
      assert.match(root, / data-foobar="x1"/);
    });

    test("forwards the custom style defined on the component", async () => {
      const root = tagWith(await show({ "data-testid": "root", style: { color: "green" } }), "data-testid", "root");
      assert.match(root, / style="[^"]*color: ?green/);
    });

    test("applies the class", async () => {
      const html = await show({ "data-testid": "root", class: "test-class" });
      assert.match(inner ? holding(html, inner) : tagWith(html, "data-testid", "root"), / class="[^"]*\btest-class\b/);
    });

    if (!render) return;

    test("forwards custom props to the element a function renders", async () => {
      const html = await show({ lang: "fr", "data-foobar": "x1", render: (given: RenderProps) => <div {...given} data-testid="custom-root" /> });
      const root = tagWith(html, "data-testid", "custom-root");
      assert.match(root, / lang="fr"/);
      assert.match(root, / data-foobar="x1"/);
    });

    test("forwards custom props to the component in render", async () => {
      const root = tagWith(await show({ lang: "fr", "data-foobar": "x1", render: <Box data-testid="custom-root" /> }), "data-testid", "custom-root");
      assert.match(root, / lang="fr"/);
      assert.match(root, / data-foobar="x1"/);
    });

    test("keeps the style of the element a function renders", async () => {
      const html = await show({ render: (given: RenderProps) => <div {...given} style={{ color: "green" }} data-testid="custom-root" /> });
      assert.match(tagWith(html, "data-testid", "custom-root"), / style="[^"]*color: ?green/);
    });

    test("keeps the style of the component in render", async () => {
      const html = await show({ render: <Box style={{ color: "green" }} data-testid="custom-root" /> });
      assert.match(tagWith(html, "data-testid", "custom-root"), / style="[^"]*color: ?green/);
    });

    test("renders the root with a function", async () => {
      const html = await show({
        render: (given: RenderProps) => (
          <div data-testid="base-ui-wrapper">
            <div {...given} data-testid="wrapped" data-test-value="x2" />
          </div>
        ),
      });
      tagWith(html, "data-testid", "base-ui-wrapper");
      assert.match(tagWith(html, "data-testid", "wrapped"), / data-test-value="x2"/);
    });

    test("renders the root with a component", async () => {
      const html = await show({ render: <Wrapper data-test-value="x2" /> });
      tagWith(html, "data-testid", "base-ui-wrapper");
      assert.match(tagWith(html, "data-testid", "wrapped"), / data-test-value="x2"/);
    });

    test("renders the root with a component that is given nothing", async () => {
      tagWith(await show({ render: <Wrapper /> }), "data-testid", "base-ui-wrapper");
    });

    test("merges the class of the part and of the component in render", async () => {
      const html = await show({ "data-testid": "root", class: "part-class", render: <Box class="render-class" /> });
      const root = tagWith(html, "data-testid", "root");
      if (inner) {
        assert.match(root, / class="[^"]*\brender-class\b/);
        assert.match(holding(html, inner), / class="[^"]*\bpart-class\b/);
      } else assert.match(root, / class="[^"]*\bpart-class\b[^"]*\brender-class\b/);
    });
  });
}
