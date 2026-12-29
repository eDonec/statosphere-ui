import { Button } from "@statosphere/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@statosphere/ui/hover-card";
import { RotateCcw } from "@statosphere/ui/icons/lucide";
import { Label } from "@statosphere/ui/label";
import { Separator } from "@statosphere/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@statosphere/ui/tabs";
import { Textarea } from "@statosphere/ui/textarea";
import { Picture } from "../../examples-pages/picture";
import { Knob } from "../../examples-pages/playground/knob";
import { Model } from "../../examples-pages/playground/model";
import { modes } from "../../examples-pages/playground/modes";
import { Actions, Presets, Save, Share, ViewCode } from "../../examples-pages/playground/toolbar";
import { Meta } from "../../shell/meta";
import { Vega } from "../../styles/vega";

const Submit = () => (
  <div class="flex items-center gap-2">
    <Button>Submit</Button>
    <Button variant="secondary">
      <span class="sr-only">Show history</span>
      <RotateCcw />
    </Button>
  </div>
);

const Settings = () => (
  <div class="hidden flex-col gap-6 sm:flex md:order-2">
    <div class="grid gap-3">
      <HoverCard>
        <HoverCardTrigger delay={200} render={(props) => <span {...props} />} class="text-sm leading-none font-medium">
          Mode
        </HoverCardTrigger>
        <HoverCardContent class="w-[320px] text-sm" side="left">
          Choose the interface that best suits your task. You can provide: a simple prompt to complete, starting and ending text to insert a completion within, or some
          text with instructions to edit it.
        </HoverCardContent>
      </HoverCard>
      <TabsList class="grid w-full grid-cols-3">
        {modes.map(({ value, label, icon: Mark }) => (
          <TabsTrigger value={value}>
            <span class="sr-only">{label}</span>
            <Mark />
          </TabsTrigger>
        ))}
      </TabsList>
    </div>
    <Model />
    <Knob
      id="temperature"
      label="Temperature"
      start={0.56}
      max={1}
      step={0.1}
      text="Controls randomness: lowering results in less random completions. As the temperature approaches zero, the model will become deterministic and repetitive."
    />
    <Knob
      id="maxlength"
      label="Maximum Length"
      start={256}
      max={4000}
      step={10}
      text="The maximum number of tokens to generate. Requests can use up to 2,048 or 4,000 tokens, shared between prompt and completion. The exact limit varies by model."
    />
    <Knob
      id="top-p"
      label="Top P"
      start={0.9}
      max={1}
      step={0.1}
      text="Control diversity via nucleus sampling: 0.5 means half of all likelihood-weighted options are considered."
    />
  </div>
);

export default function Playground() {
  return (
    <>
      <Meta title="Playground" description="The OpenAI Playground built using the components." picture="examples" />
      <Vega />
      <Picture name="playground" label="Playground" height={916} />
      <div class="style-vega hidden flex-1 flex-col md:flex">
        <div class="container flex flex-col items-start justify-between gap-2 py-4 sm:flex-row sm:items-center sm:gap-0 md:h-16">
          <h2 class="ps-0.5 text-lg font-semibold">Playground</h2>
          <div class="ms-auto flex w-full gap-2 sm:justify-end">
            <Presets />
            <Save />
            <div class="hidden gap-2 md:flex">
              <ViewCode />
              <Share />
            </div>
            <Actions />
          </div>
        </div>
        <Separator />
        <Tabs defaultValue="complete" class="flex flex-1 flex-col">
          <div class="container flex flex-1 flex-col py-6">
            <div class="grid flex-1 items-stretch gap-6 md:grid-cols-[1fr_200px]">
              <Settings />
              <div class="flex flex-1 flex-col md:order-1">
                <TabsContent value="complete" class="mt-0 border-0 p-0">
                  <div class="flex h-full flex-col gap-4">
                    <Textarea aria-label="Prompt" placeholder="Write a tagline for an ice cream shop" class="min-h-[400px] flex-1 p-4 md:min-h-[700px] lg:min-h-[700px]" />
                    <Submit />
                  </div>
                </TabsContent>
                <TabsContent value="insert" class="mt-0 flex flex-col gap-4 border-0 p-0">
                  <div class="grid h-full grid-rows-2 gap-6 lg:grid-cols-2 lg:grid-rows-1">
                    <Textarea
                      aria-label="Text to insert into"
                      placeholder="We're writing to [inset]. Congrats from OpenAI!"
                      class="h-full min-h-[300px] p-4 lg:min-h-[700px] xl:min-h-[700px]"
                    />
                    <div class="rounded-md border bg-muted" />
                  </div>
                  <Submit />
                </TabsContent>
                <TabsContent value="edit" class="mt-0 flex flex-col gap-4 border-0 p-0">
                  <div class="grid h-full gap-6 lg:grid-cols-2">
                    <div class="flex flex-col gap-4">
                      <div class="flex flex-1 flex-col gap-2">
                        <Label for="input" class="sr-only">
                          Input
                        </Label>
                        <Textarea id="input" placeholder="We is going to the market." class="flex-1 p-4 lg:min-h-[580px]" />
                      </div>
                      <div class="flex flex-col gap-2">
                        <Label for="instructions">Instructions</Label>
                        <Textarea id="instructions" placeholder="Fix the grammar." />
                      </div>
                    </div>
                    <div class="min-h-[400px] rounded-md border bg-muted lg:min-h-[700px]" />
                  </div>
                  <Submit />
                </TabsContent>
              </div>
            </div>
          </div>
        </Tabs>
      </div>
    </>
  );
}
