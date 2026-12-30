import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { render as renderHtml } from "statosphere/test";
import type { RenderProps } from "@statosphere/ui/slot";

type Component = (props: never) => JSX.Element;
type Open = (props: Record<string, unknown>) => JSX.Element;

interface Options {
  props?: Record<string, unknown>;
  wrap?: (element: JSX.Element) => JSX.Element;
  render?: Drawn;
  inner?: string;
  state?: string[];
}

type Given = Record<string, unknown>;
export interface Drawn {
  box: (props: Given, given: Given) => JSX.Element;
  wrapper: (props: Given, given: Given) => JSX.Element;
  call: (props: Given) => JSX.Element;
  styled: (props: Given) => JSX.Element;
  wrapped: (props: Given) => JSX.Element;
}

export function Box({ children, ...props }: RenderProps) {
  return <div {...props}>{children}</div>;
}

export function Wrapper({ children, ...props }: RenderProps) {
  return (
    <div data-testid="base-ui-wrapper">
      <div {...props} data-testid="wrapped">
        {children}
      </div>
    </div>
  );
}

export const Root = (given: RenderProps) => <div {...given} data-testid="custom-root" />;
export const StyledRoot = (given: RenderProps) => <div {...given} style={{ color: "green" }} data-testid="custom-root" />;
export const WrappedRoot = (given: RenderProps) => (
  <div data-testid="base-ui-wrapper">
    <div {...given} data-testid="wrapped" data-test-value="x2" />
  </div>
);

const own = /^(class|style|data-testid|data-enhanced|data-[a-z])$/;
const flags = /^(autofocus|disabled|hidden|inert|open|readonly|required)$/;

const tagWith = (html: string, name: string, value: string): string => {
  const tag = new RegExp(`<[a-z]+[^>]*\\b${name}="${value}"[^>]*>`).exec(html)?.[0];
  assert.ok(tag, `No element has ${name}="${value}" in ${html}`);
  return tag;
};

const holding = (html: string, name: string): string => {
  const tag = new RegExp(`<[a-z]+[^>]* class="[^"]*\\b${name}\\b[^>]*>`).exec(html)?.[0];
  assert.ok(tag, `No element has the class ${name} in ${html}`);
  return tag;
};

export function conformance(name: string, component: Component, { props = {}, wrap = (element) => element, render, inner, state = [] }: Options = {}): void {
  const Part = component as unknown as Open;
  const show = async (own: Record<string, unknown>) => (await renderHtml(wrap(<Part {...props} {...own} />))).html;

  const drawn = async (element: JSX.Element) => (await renderHtml(wrap(element))).html;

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

    test("lets the page replace each attribute that it sets", async () => {
      const root = tagWith(await show({ "data-testid": "root" }), "data-testid", "root");
      const kept: string[] = [];
      for (const [, attribute] of root.matchAll(/ ([a-z][\w-]*)(?=[ =>/])/g)) {
        if (!attribute || own.test(attribute) || state.includes(attribute)) continue;
        const flag = flags.test(attribute);
        const given = tagWith(await show({ "data-testid": "root", [attribute]: flag ? false : "x1" }), "data-testid", "root");
        if (flag ? new RegExp(` ${attribute}[ =>]`).test(given) : !given.includes(` ${attribute}="x1"`)) kept.push(attribute);
      }
      assert.deepEqual([name, ...kept], [name]);
    });

    if (!render) return;

    test("forwards custom props to the element a function renders", async () => {
      const html = await drawn(render.call({ ...props, lang: "fr", "data-foobar": "x1" }));
      const root = tagWith(html, "data-testid", "custom-root");
      assert.match(root, / lang="fr"/);
      assert.match(root, / data-foobar="x1"/);
    });

    test("forwards custom props to the component in render", async () => {
      const root = tagWith(await drawn(render.box({ ...props, lang: "fr", "data-foobar": "x1" }, { "data-testid": "custom-root" })), "data-testid", "custom-root");
      assert.match(root, / lang="fr"/);
      assert.match(root, / data-foobar="x1"/);
    });

    test("keeps the style of the element a function renders", async () => {
      const html = await drawn(render.styled({ ...props }));
      assert.match(tagWith(html, "data-testid", "custom-root"), / style="[^"]*color: ?green/);
    });

    test("keeps the style of the component in render", async () => {
      const html = await drawn(render.box({ ...props }, { "style": { color: "green" }, "data-testid": "custom-root" }));
      assert.match(tagWith(html, "data-testid", "custom-root"), / style="[^"]*color: ?green/);
    });

    test("renders the root with a function", async () => {
      const html = await drawn(render.wrapped({ ...props }));
      tagWith(html, "data-testid", "base-ui-wrapper");
      assert.match(tagWith(html, "data-testid", "wrapped"), / data-test-value="x2"/);
    });

    test("renders the root with a component", async () => {
      const html = await drawn(render.wrapper({ ...props }, { "data-test-value": "x2" }));
      tagWith(html, "data-testid", "base-ui-wrapper");
      assert.match(tagWith(html, "data-testid", "wrapped"), / data-test-value="x2"/);
    });

    test("renders the root with a component that is given nothing", async () => {
      tagWith(await drawn(render.wrapper({ ...props }, {})), "data-testid", "base-ui-wrapper");
    });

    test("merges the class of the part and of the component in render", async () => {
      const html = await drawn(render.box({ ...props, "data-testid": "root", class: "part-class" }, { class: "render-class" }));
      const root = tagWith(html, "data-testid", "root");
      if (inner) {
        assert.match(root, / class="[^"]*\brender-class\b/);
        assert.match(holding(html, inner), / class="[^"]*\bpart-class\b/);
      } else assert.match(root, / class="[^"]*\brender-class\b[^"]*\bpart-class\b/);
    });
  });
}
