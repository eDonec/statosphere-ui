import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { Slot } from "statosphere";
import { render } from "statosphere/test";
import { Combobox, ComboboxClear } from "@statosphere/ui/combobox";
import { RadioGroup } from "@statosphere/ui/radio-group";
import { ToastAction, ToastClose } from "@statosphere/ui/toast";
import { Toggle } from "@statosphere/ui/toggle";
import { ToggleGroup } from "@statosphere/ui/toggle-group";
import { Avatar, AvatarFallback, AvatarImage } from "@statosphere/ui/avatar";
import { Badge } from "@statosphere/ui/badge";
import { BreadcrumbLink } from "@statosphere/ui/breadcrumb";
import { Button } from "@statosphere/ui/button";
import { ButtonGroup, ButtonGroupText } from "@statosphere/ui/button-group";
import { Collapsible } from "@statosphere/ui/collapsible";
import { Direction, DirectionProvider } from "@statosphere/ui/direction";
import { Field, FieldError, FieldSeparator } from "@statosphere/ui/field";
import { Input } from "@statosphere/ui/input";
import { InputOTP, REGEXP_ONLY_CHARS, REGEXP_ONLY_DIGITS, REGEXP_ONLY_DIGITS_AND_CHARS } from "@statosphere/ui/input-otp";
import { Item, ItemGroup, ItemTitle } from "@statosphere/ui/item";
import { Label } from "@statosphere/ui/label";
import { PaginationLink } from "@statosphere/ui/pagination";
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from "@statosphere/ui/progress";
import { Separator } from "@statosphere/ui/separator";
import type { PartProps } from "@statosphere/ui/slot";
import { Box, conformance, Root, StyledRoot, WrappedRoot, Wrapper } from "./conformance";

const inProgress = (part: JSX.Element) => <Progress value={40}>{part}</Progress>;
const inAvatar = (part: JSX.Element) => <Avatar>{part}</Avatar>;

conformance("Separator", Separator, { render: { box: (props, given) => <Separator {...props} render={<Box {...given} />} />, wrapper: (props, given) => <Separator {...props} render={<Wrapper {...given} />} />, call: (props) => <Separator {...props} render={Root} />, styled: (props) => <Separator {...props} render={StyledRoot} />, wrapped: (props) => <Separator {...props} render={WrappedRoot} /> } });
conformance("Avatar", Avatar, { render: { box: (props, given) => <Avatar {...props} render={<Box {...given} />} />, wrapper: (props, given) => <Avatar {...props} render={<Wrapper {...given} />} />, call: (props) => <Avatar {...props} render={Root} />, styled: (props) => <Avatar {...props} render={StyledRoot} />, wrapped: (props) => <Avatar {...props} render={WrappedRoot} /> } });
conformance("AvatarImage", AvatarImage, { props: { src: "/test.png" }, wrap: inAvatar, render: { box: (props, given) => <AvatarImage {...props} render={<Box {...given} />} />, wrapper: (props, given) => <AvatarImage {...props} render={<Wrapper {...given} />} />, call: (props) => <AvatarImage {...props} render={Root} />, styled: (props) => <AvatarImage {...props} render={StyledRoot} />, wrapped: (props) => <AvatarImage {...props} render={WrappedRoot} /> } });
conformance("AvatarFallback", AvatarFallback, { wrap: inAvatar, render: { box: (props, given) => <AvatarFallback {...props} render={<Box {...given} />} />, wrapper: (props, given) => <AvatarFallback {...props} render={<Wrapper {...given} />} />, call: (props) => <AvatarFallback {...props} render={Root} />, styled: (props) => <AvatarFallback {...props} render={StyledRoot} />, wrapped: (props) => <AvatarFallback {...props} render={WrappedRoot} /> } });
conformance("Input", Input, { render: { box: (props, given) => <Input {...props} render={<Box {...given} />} />, wrapper: (props, given) => <Input {...props} render={<Wrapper {...given} />} />, call: (props) => <Input {...props} render={Root} />, styled: (props) => <Input {...props} render={StyledRoot} />, wrapped: (props) => <Input {...props} render={WrappedRoot} /> } });
conformance("Button", Button, { render: { box: (props, given) => <Button {...props} render={<Box {...given} />} />, wrapper: (props, given) => <Button {...props} render={<Wrapper {...given} />} />, call: (props) => <Button {...props} render={Root} />, styled: (props) => <Button {...props} render={StyledRoot} />, wrapped: (props) => <Button {...props} render={WrappedRoot} /> } });
conformance("Toggle", Toggle, { state: ["aria-pressed"], render: { box: (props, given) => <Toggle {...props} render={<Box {...given} />} />, wrapper: (props, given) => <Toggle {...props} render={<Wrapper {...given} />} />, call: (props) => <Toggle {...props} render={Root} />, styled: (props) => <Toggle {...props} render={StyledRoot} />, wrapped: (props) => <Toggle {...props} render={WrappedRoot} /> } });
conformance("ToggleGroup", ToggleGroup, { render: { box: (props, given) => <ToggleGroup {...props} render={<Box {...given} />} />, wrapper: (props, given) => <ToggleGroup {...props} render={<Wrapper {...given} />} />, call: (props) => <ToggleGroup {...props} render={Root} />, styled: (props) => <ToggleGroup {...props} render={StyledRoot} />, wrapped: (props) => <ToggleGroup {...props} render={WrappedRoot} /> } });
conformance("RadioGroup", RadioGroup, { render: { box: (props, given) => <RadioGroup {...props} render={<Box {...given} />} />, wrapper: (props, given) => <RadioGroup {...props} render={<Wrapper {...given} />} />, call: (props) => <RadioGroup {...props} render={Root} />, styled: (props) => <RadioGroup {...props} render={StyledRoot} />, wrapped: (props) => <RadioGroup {...props} render={WrappedRoot} /> } });
conformance("ToastAction", ToastAction, { render: { box: (props, given) => <ToastAction {...props} render={<Box {...given} />} />, wrapper: (props, given) => <ToastAction {...props} render={<Wrapper {...given} />} />, call: (props) => <ToastAction {...props} render={Root} />, styled: (props) => <ToastAction {...props} render={StyledRoot} />, wrapped: (props) => <ToastAction {...props} render={WrappedRoot} /> } });
conformance("ToastClose", ToastClose, { render: { box: (props, given) => <ToastClose {...props} render={<Box {...given} />} />, wrapper: (props, given) => <ToastClose {...props} render={<Wrapper {...given} />} />, call: (props) => <ToastClose {...props} render={Root} />, styled: (props) => <ToastClose {...props} render={StyledRoot} />, wrapped: (props) => <ToastClose {...props} render={WrappedRoot} /> } });
conformance("ComboboxClear", ComboboxClear, { wrap: (part) => <Combobox>{part}</Combobox>, render: { box: (props, given) => <ComboboxClear {...props} render={<Box {...given} />} />, wrapper: (props, given) => <ComboboxClear {...props} render={<Wrapper {...given} />} />, call: (props) => <ComboboxClear {...props} render={Root} />, styled: (props) => <ComboboxClear {...props} render={StyledRoot} />, wrapped: (props) => <ComboboxClear {...props} render={WrappedRoot} /> } });
conformance("Badge", Badge, { render: { box: (props, given) => <Badge {...props} render={<Box {...given} />} />, wrapper: (props, given) => <Badge {...props} render={<Wrapper {...given} />} />, call: (props) => <Badge {...props} render={Root} />, styled: (props) => <Badge {...props} render={StyledRoot} />, wrapped: (props) => <Badge {...props} render={WrappedRoot} /> } });
conformance("BreadcrumbLink", BreadcrumbLink, { render: { box: (props, given) => <BreadcrumbLink {...props} render={<Box {...given} />} />, wrapper: (props, given) => <BreadcrumbLink {...props} render={<Wrapper {...given} />} />, call: (props) => <BreadcrumbLink {...props} render={Root} />, styled: (props) => <BreadcrumbLink {...props} render={StyledRoot} />, wrapped: (props) => <BreadcrumbLink {...props} render={WrappedRoot} /> } });
conformance("ButtonGroupText", ButtonGroupText, { render: { box: (props, given) => <ButtonGroupText {...props} render={<Box {...given} />} />, wrapper: (props, given) => <ButtonGroupText {...props} render={<Wrapper {...given} />} />, call: (props) => <ButtonGroupText {...props} render={Root} />, styled: (props) => <ButtonGroupText {...props} render={StyledRoot} />, wrapped: (props) => <ButtonGroupText {...props} render={WrappedRoot} /> } });
conformance("Item", Item, { render: { box: (props, given) => <Item {...props} render={<Box {...given} />} />, wrapper: (props, given) => <Item {...props} render={<Wrapper {...given} />} />, call: (props) => <Item {...props} render={Root} />, styled: (props) => <Item {...props} render={StyledRoot} />, wrapped: (props) => <Item {...props} render={WrappedRoot} /> } });
conformance("Progress", Progress, { state: ["aria-valuenow", "data-progressing"], props: { value: 50 }, render: { box: (props, given) => <Progress {...props} render={<Box {...given} />} />, wrapper: (props, given) => <Progress {...props} render={<Wrapper {...given} />} />, call: (props) => <Progress {...props} render={Root} />, styled: (props) => <Progress {...props} render={StyledRoot} />, wrapped: (props) => <Progress {...props} render={WrappedRoot} /> } });
conformance("ProgressTrack", ProgressTrack, { wrap: inProgress, render: { box: (props, given) => <ProgressTrack {...props} render={<Box {...given} />} />, wrapper: (props, given) => <ProgressTrack {...props} render={<Wrapper {...given} />} />, call: (props) => <ProgressTrack {...props} render={Root} />, styled: (props) => <ProgressTrack {...props} render={StyledRoot} />, wrapped: (props) => <ProgressTrack {...props} render={WrappedRoot} /> } });
conformance("ProgressIndicator", ProgressIndicator, { wrap: inProgress, render: { box: (props, given) => <ProgressIndicator {...props} render={<Box {...given} />} />, wrapper: (props, given) => <ProgressIndicator {...props} render={<Wrapper {...given} />} />, call: (props) => <ProgressIndicator {...props} render={Root} />, styled: (props) => <ProgressIndicator {...props} render={StyledRoot} />, wrapped: (props) => <ProgressIndicator {...props} render={WrappedRoot} /> } });
conformance("ProgressLabel", ProgressLabel, { wrap: inProgress, render: { box: (props, given) => <ProgressLabel {...props} render={<Box {...given} />} />, wrapper: (props, given) => <ProgressLabel {...props} render={<Wrapper {...given} />} />, call: (props) => <ProgressLabel {...props} render={Root} />, styled: (props) => <ProgressLabel {...props} render={StyledRoot} />, wrapped: (props) => <ProgressLabel {...props} render={WrappedRoot} /> } });
conformance("ProgressValue", ProgressValue, { wrap: inProgress, render: { box: (props, given) => <ProgressValue {...props} render={<Box {...given} />} />, wrapper: (props, given) => <ProgressValue {...props} render={<Wrapper {...given} />} />, call: (props) => <ProgressValue {...props} render={Root} />, styled: (props) => <ProgressValue {...props} render={StyledRoot} />, wrapped: (props) => <ProgressValue {...props} render={WrappedRoot} /> } });

const show = async (element: JSX.Element) => (await render(element)).html;
const attribute = (html: string, slot: string, name: string): string | undefined => {
  const tag = new RegExp(`<\\w+[^>]*data-slot="${slot}"[^>]*>`).exec(html)?.[0] ?? "";
  return new RegExp(` ${name}="([^"]*)"`).exec(tag)?.[1];
};
const textOf = (html: string, slot: string): string => new RegExp(`data-slot="${slot}"[^>]*>(.*?)</`).exec(html)?.[1]?.replace(/<[^>]*>/g, "") ?? "";

describe("render", () => {
  test("an element in render takes the look of the part", async () => {
    const { html, live } = await render(
      <Badge variant="outline" render={<a href="#link" />}>
        Open
      </Badge>,
    );
    assert.match(html, /^<a(?=[^>]* href="#link")(?=[^>]* data-slot="badge")(?=[^>]* data-variant="outline")(?=[^>]* class="[^"]*cn-badge-variant-outline)[^>]*>Open<\/a>$/);
    assert.deepEqual(live, []);
  });

  test("a label stands in for the text of a button group", async () => {
    const html = await show(<ButtonGroupText render={<Label for="url" />}>https://</ButtonGroupText>);
    assert.match(html, /^<label [^>]*for="url"/);
    assert.match(html, /cn-button-group-text/);
    assert.match(html, /cn-label/);
    assert.match(html, />https:\/\/<\/label>$/);
  });
});

describe("Progress", () => {
  test("sets the ARIA attributes", async () => {
    const html = await show(
      <Progress value={30}>
        <ProgressLabel>Downloading</ProgressLabel>
        <ProgressValue />
      </Progress>,
    );
    assert.equal(attribute(html, "progress", "role"), "progressbar");
    assert.equal(attribute(html, "progress", "aria-valuenow"), "30");
    assert.equal(attribute(html, "progress", "aria-valuemin"), "0");
    assert.equal(attribute(html, "progress", "aria-valuemax"), "100");
    assert.equal(attribute(html, "progress", "aria-valuetext"), (0.3).toLocaleString("en-US", { style: "percent" }));
    assert.ok(attribute(html, "progress-label", "id"));
    assert.equal(attribute(html, "progress", "aria-labelledby"), attribute(html, "progress-label", "id"));
    assert.equal(textOf(html, "progress-label"), "Downloading");
  });

  test("shows the value as a percentage when it has no children", async () => {
    const html = await show(
      <Progress value={30}>
        <ProgressValue />
      </Progress>,
    );
    assert.equal(textOf(html, "progress-value"), (0.3).toLocaleString("en-US", { style: "percent" }));
  });

  test("formats the value", async () => {
    const format: Intl.NumberFormatOptions = { style: "currency", currency: "USD" };
    const expected = new Intl.NumberFormat("en-US", format).format(30);
    const html = await show(
      <Progress value={30} format={format}>
        <ProgressValue />
      </Progress>,
    );
    assert.equal(textOf(html, "progress-value"), expected);
    assert.equal(attribute(html, "progress", "aria-valuetext"), expected);
  });

  test("says the value in the words of the page", async () => {
    assert.equal(attribute(await show(<Progress value={30} aria-valuetext="30 of 100 files" />), "progress", "aria-valuetext"), "30 of 100 files");
    assert.equal(attribute(await show(<Progress value={null} aria-valuetext="Counting" />), "progress", "aria-valuetext"), "Counting");
  });

  test("formats in the locale", async () => {
    const html = await show(
      <Progress value={70.51} format={{ style: "decimal", minimumFractionDigits: 2, maximumFractionDigits: 2 }} locale="de-DE">
        <ProgressValue />
      </Progress>,
    );
    assert.equal(textOf(html, "progress-value"), new Intl.NumberFormat("de-DE").format(70.51));
  });

  test("gives the formatted and the plain value to its children", async () => {
    const format: Intl.NumberFormatOptions = { style: "currency", currency: "USD" };
    const given: unknown[][] = [];
    const note = (...args: unknown[]) => {
      given.push(args);
      return "";
    };
    await show(
      <Progress value={30} format={format}>
        <ProgressValue children={note} />
      </Progress>,
    );
    await show(
      <Progress value={null} format={format}>
        <ProgressValue children={note} />
      </Progress>,
    );
    assert.deepEqual(given, [
      [new Intl.NumberFormat("en-US", format).format(30), 30],
      ["indeterminate", null],
    ]);
  });

  test("is indeterminate, progressing or complete", async () => {
    for (const [value, status] of [
      [null, "indeterminate"],
      [40, "progressing"],
      [100, "complete"],
    ] as const)
      assert.equal(attribute(await show(<Progress value={value} />), "progress", `data-${status}`), "");
    assert.equal(attribute(await show(<Progress value={null} />), "progress", "aria-valuenow"), undefined);
    assert.equal(attribute(await show(<Progress value={null} />), "progress", "aria-valuetext"), "indeterminate progress");
  });

  test("counts from min to max", async () => {
    const html = await show(<Progress value={15} min={10} max={20} />);
    assert.match(attribute(html, "progress-indicator", "style") ?? "", /width: ?50%/);
  });
});

function Probe() {
  const direction = $use(Direction);
  return <span>{direction}</span>;
}

describe("DirectionProvider", () => {
  test("is ltr outside a provider", async () => {
    assert.equal(await show(<Probe />), "<span>ltr</span>");
  });

  test("gives its direction to what is inside", async () => {
    for (const direction of ["rtl", "ltr"] as const)
      assert.equal(
        await show(
          <DirectionProvider direction={direction}>
            <Probe />
          </DirectionProvider>,
        ),
        `<span>${direction}</span>`,
      );
  });
});

describe("FieldError", () => {
  const items = (html: string) => [...html.matchAll(/<li[^>]*>(.*?)<\/li>/g)].map(([, text]) => text);

  test("shows its children before the errors", async () => {
    const html = await show(<FieldError errors={[{ message: "No" }]}>Yes</FieldError>);
    assert.equal(html.replace(/<template[\s\S]*<\/template>/g, "").replace(/<[^>]*>/g, ""), "Yes");
  });

  test("shows one message as text, also when it comes twice", async () => {
    const html = await show(<FieldError errors={[{ message: "Too short" }, { message: "Too short" }]} />);
    assert.equal(html.replace(/<template[\s\S]*<\/template>/g, "").replace(/<[^>]*>/g, ""), "Too short");
  });

  test("shows several messages as a list, each once, and leaves out errors without one", async () => {
    assert.deepEqual(items(await show(<FieldError errors={[{ message: "a" }, null, { message: "b" }, { message: "a" }, {}]} />)), ["a", "b"]);
  });
});

describe("InputOTP", () => {
  const modeOf = async (props: Partial<Parameters<typeof InputOTP>[0]>) => attribute(await show(<InputOTP maxLength={6} {...props} />), "input-otp", "inputmode");

  test("asks for the keyboard with numbers only where it takes digits only", async () => {
    for (const pattern of [undefined, "", REGEXP_ONLY_DIGITS, "^[0-9]*$", /^\d{0,6}$/, "^[1-6]+$"]) assert.equal(await modeOf({ pattern }), "numeric", String(pattern));
    for (const pattern of [REGEXP_ONLY_CHARS, REGEXP_ONLY_DIGITS_AND_CHARS, /^[A-F\d]+$/, "^\\d{0,3}[A-Z]*$", "^[\\d-]+$", ".", " "]) assert.equal(await modeOf({ pattern }), "text", String(pattern));
  });

  test("leaves an inputmode that is given", async () => {
    assert.equal(await modeOf({ pattern: REGEXP_ONLY_CHARS, inputmode: "numeric" }), "numeric");
    assert.equal(await modeOf({ inputmode: "tel" }), "tel");
  });
});

describe("Item", () => {
  const roles = (html: string) => [...html.matchAll(/<(\w+)[^>]*? role="(\w+)"/g)].map(([, tag, role]) => `${tag} ${role}`);

  test("is a list item in a group, and only there", async () => {
    assert.deepEqual(roles(await show(<Item>Alone</Item>)), []);
    assert.deepEqual(roles(await show(<ItemGroup><Item>One</Item><Item>Two</Item></ItemGroup>)), ["div list", "div listitem", "div listitem"]);
    assert.deepEqual(roles(await show(<ItemGroup><Item><Item>Inner</Item></Item></ItemGroup>)), ["div list", "div listitem"]);
  });

  test("stays a link or a button in a group, inside the list item", async () => {
    const html = await show(<ItemGroup><Item render={<a href="#there" />}><ItemTitle>One</ItemTitle></Item></ItemGroup>);
    assert.deepEqual(roles(html), ["div list", "div listitem"]);
    assert.match(html, /<div role="listitem" class="contents">\s*<a [^>]*data-slot="item"/);
  });

  test("keeps a role that is given", async () => {
    assert.deepEqual(roles(await show(<ItemGroup><Item role="presentation">One</Item><Item render={<a href="#there" />} role="listitem">Two</Item></ItemGroup>)), ["div list", "div presentation", "a listitem"]);
  });
});

describe("Field", () => {
  test("writes its marks as the words that the styles ask for", async () => {
    const html = await show(<Field data-invalid data-disabled="false" orientation="horizontal" />);
    assert.equal(attribute(html, "field", "data-invalid"), "true");
    assert.equal(attribute(html, "field", "data-disabled"), undefined);
    assert.equal(attribute(html, "field", "data-orientation"), "horizontal");
  });

  test("a separator says whether it has content", async () => {
    assert.equal(attribute(await show(<FieldSeparator />), "field-separator", "data-content"), "false");
    assert.equal(attribute(await show(<FieldSeparator>Or</FieldSeparator>), "field-separator", "data-content"), "true");
  });
});

describe("classes", () => {
  test("the class of the author wins over the layout of an orientation", async () => {
    const field = attribute(await show(<Field class="flex-row" />), "field", "class")?.split(" ") ?? [];
    assert.ok(field.includes("flex-row") && !field.includes("flex-col"));
    const group = attribute(await show(<ButtonGroup orientation="vertical" class="flex-row" />), "button-group", "class")?.split(" ") ?? [];
    assert.ok(group.includes("flex-row") && !group.includes("flex-col"));
  });

  test("the current page of a pagination looks and says so", async () => {
    const html = await show(<PaginationLink href="#" isActive />);
    assert.equal(attribute(html, "pagination-link", "aria-current"), "page");
    assert.equal(attribute(html, "pagination-link", "data-active"), "true");
    assert.match(attribute(html, "pagination-link", "class") ?? "", /cn-button-variant-outline/);
  });
});

const Trigger = ({ render, children, ...props }: PartProps) => (
  <Slot of={render ?? <button type="button" />} aria-disabled="true" data-disabled="" disabled {...props}>
    {children}
  </Slot>
);

describe("Button", () => {
  const tag = async (element: JSX.Element) => (await show(element)).match(/<button[^>]*>/)?.[0].replace(/ class="[^"]*"/, "") ?? "";

  test("keeps the disabled marks it is given", async () => {
    const button = await tag(
      <Button aria-disabled={true} data-disabled="yes">
        Save
      </Button>,
    );
    assert.match(button, / aria-disabled="true"/);
    assert.match(button, / data-disabled="yes"/);
    assert.doesNotMatch(button, / disabled[ >]/);
  });

  test("has none of them by itself", async () => {
    assert.doesNotMatch(await tag(<Button>Save</Button>), /disabled|tabindex/);
    assert.match(await tag(<Button disabled>Save</Button>), / disabled[ >]/);
  });

  test("takes them from a trigger", async () => {
    const button = await tag(
      <Trigger render={<Button />}>Save</Trigger>,
    );
    assert.match(button, / aria-disabled="true"/);
    assert.match(button, / data-disabled(=""|[ >])/);
    assert.match(button, / disabled[ >]/);
  });

  test("says that it is disabled when it stays focusable", async () => {
    const button = await tag(
      <Button disabled focusableWhenDisabled>
        Save
      </Button>,
    );
    assert.match(button, / aria-disabled="true"/);
    assert.match(button, / data-disabled(=""|[ >])/);
    assert.match(button, / tabindex="0"/);
    assert.doesNotMatch(button, / disabled[ >]/);
  });
});
