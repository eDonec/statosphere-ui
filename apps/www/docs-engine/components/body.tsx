import { type Children, raw } from "statosphere";
import type { Body as Content, Part as PartModel, Value } from "../model";
import { CodeBlock, ComponentSource, PackageCommand } from "./code";
import { ComponentPreview } from "./preview";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Button, Callout, ComponentsList, Image, Kbd, LinkedCard, Step, Steps } from "./prose";
import { CodeTabs, Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

type Render = (props: Record<string, Value | Children>) => JSX.Element;

const parts = {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Callout,
  CodeBlock,
  CodeTabs,
  ComponentPreview,
  ComponentSource,
  ComponentsList,
  Image,
  Kbd,
  LinkedCard,
  PackageCommand,
  Step,
  Steps,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} as unknown as Readonly<Record<string, Render>>;

function Part({ part, props, children }: PartModel) {
  const Tag = parts[part];
  if (!Tag) throw new Error(`There is no part called ${part}`);
  return (
    <Tag {...props}>
      <Body content={children} />
    </Tag>
  );
}

export const Body = ({ content }: { content: Content }) => (
  <>{content.map((item) => (typeof item === "string" ? raw(item) : <Part {...item} />))}</>
);
