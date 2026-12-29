import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@statosphere/ui/alert-dialog";
import { Button } from "@statosphere/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@statosphere/ui/command";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@statosphere/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@statosphere/ui/dropdown-menu";
import { ChevronsUpDown, Copy, MoreHorizontal } from "@statosphere/ui/icons/lucide";
import { Input } from "@statosphere/ui/input";
import { Label } from "@statosphere/ui/label";
import { toast } from "@statosphere/ui/lib/sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";
import { Switch } from "@statosphere/ui/switch";
import { Textarea } from "@statosphere/ui/textarea";
import { presets } from "./presets";

export function Presets() {
  let chosen = $state("");
  return (
    <div class="flex flex-1 md:max-w-[200px] lg:max-w-[300px]">
      <Popover>
        <PopoverTrigger render={<Button variant="outline" role="combobox" class="w-full justify-between" />}>
          <span class="truncate">{chosen || "Load a preset..."}</span>
          <ChevronsUpDown class="opacity-50" />
        </PopoverTrigger>
        <PopoverContent class="w-[300px] p-0">
          <Command>
            <CommandInput placeholder="Search presets..." />
            <CommandList>
              <CommandEmpty>No presets found.</CommandEmpty>
              <CommandGroup heading="Examples">
                {presets.map((name) => (
                  <CommandItem
                    value={name}
                    data-checked={chosen === name || undefined}
                    onSelect={(_, event) => {
                      chosen = name;
                      (event.target as Element).closest<HTMLElement>("[popover]")?.hidePopover();
                    }}
                  >
                    {name}
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup>
                <CommandItem>More examples</CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export const Save = () => (
  <Dialog>
    <DialogTrigger render={<Button variant="secondary" />}>Save</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Save preset</DialogTitle>
        <DialogDescription>This will save the current playground state as a preset which you can access later or share with others.</DialogDescription>
      </DialogHeader>
      <div class="grid gap-6 py-4">
        <div class="grid gap-3">
          <Label for="name">Name</Label>
          <Input id="name" autofocus />
        </div>
        <div class="grid gap-3">
          <Label for="description">Description</Label>
          <Textarea id="description" />
        </div>
      </div>
      <DialogFooter>
        <Button type="submit">Save</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

const settings = [
  { name: "model", value: '"davinci"', look: "text-green-300" },
  { name: "prompt", value: '""', look: "text-amber-300" },
  { name: "temperature", value: "0.9", look: "text-amber-300" },
  { name: "max_tokens", value: "5", look: "text-amber-300" },
  { name: "top_p", value: "1", look: "text-amber-300" },
  { name: "frequency_penalty", value: "0", look: "text-amber-300" },
  { name: "presence_penalty", value: "0", look: "text-green-300" },
];

export const ViewCode = () => (
  <Dialog>
    <DialogTrigger render={<Button variant="secondary" />}>View code</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>View code</DialogTitle>
        <DialogDescription>You can use the following code to start integrating your current prompt and settings into your application.</DialogDescription>
      </DialogHeader>
      <div class="grid gap-4">
        <div class="rounded-md bg-black p-6">
          <pre>
            <code class="grid gap-1 text-sm text-white [&_span]:h-4">
              <span>
                <span class="text-sky-300">import</span> os
              </span>
              <span>
                <span class="text-sky-300">import</span> openai
              </span>
              <span />
              <span>
                openai.api_key = os.getenv(<span class="text-green-300">"OPENAI_API_KEY"</span>)
              </span>
              <span />
              <span>response = openai.Completion.create(</span>
              {settings.map(({ name, value, look }) => (
                <span>
                  {`  ${name}=`}
                  <span class={look}>{value}</span>,
                </span>
              ))}
              <span>)</span>
            </code>
          </pre>
        </div>
        <p class="text-sm text-muted-foreground">
          Your API Key can be found here. You should use environment variables or a secret management tool to expose your key to your applications.
        </p>
      </div>
    </DialogContent>
  </Dialog>
);

const address = "https://platform.openai.com/playground/p/7bbKYQvsVkNmVb8NGcdUOLae?model=text-davinci-003";

export const Share = () => (
  <Popover>
    <PopoverTrigger render={<Button variant="secondary" />}>Share</PopoverTrigger>
    <PopoverContent align="end" class="flex w-[520px] flex-col gap-4">
      <div class="flex flex-col gap-1 text-center sm:text-start">
        <h3 class="text-lg font-semibold">Share preset</h3>
        <p class="text-sm text-muted-foreground">Anyone who has this link and an OpenAI account will be able to view this.</p>
      </div>
      <div class="relative flex-1">
        <Label for="link" class="sr-only">
          Link
        </Label>
        <Input id="link" value={address} readonly class="h-9 pe-10" />
        <Button size="icon" variant="ghost" class="absolute end-1 top-1 size-7">
          <span class="sr-only">Copy</span>
          <Copy class="size-3.5" />
        </Button>
      </div>
    </PopoverContent>
  </Popover>
);

const FilterDialog = () => (
  <Dialog>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Content filter preferences</DialogTitle>
        <DialogDescription>
          The content filter flags text that may violate our content policy. It's powered by our moderation endpoint which is free to use to moderate your OpenAI API
          traffic. Learn more.
        </DialogDescription>
      </DialogHeader>
      <div class="py-6">
        <h4 class="text-sm text-muted-foreground">Playground Warnings</h4>
        <div class="flex items-start justify-between gap-4 pt-3">
          <Switch name="show" id="show" defaultChecked />
          <Label class="grid gap-1 font-normal" for="show">
            <span class="font-semibold">Show a warning when content is flagged</span>
            <span class="text-sm text-muted-foreground">A warning will be shown when sexual, hateful, violent or self-harm content is detected.</span>
          </Label>
        </div>
      </div>
      <DialogFooter>
        <DialogClose render={<Button variant="secondary" />}>Close</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

const Delete = () => (
  <div class="contents" onClick={() => toast.success("This preset has been deleted.")}>
    <AlertDialogCancel variant="destructive">Delete</AlertDialogCancel>
  </div>
);

const DeleteDialog = () => (
  <AlertDialog>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
        <AlertDialogDescription>
          This action cannot be undone. This preset will no longer be accessible by you or others you've shared it with.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <Delete />
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

export function Actions() {
  const filter = $ref<HTMLDivElement>();
  const remove = $ref<HTMLDivElement>();
  return (
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="secondary" size="icon" />}>
          <span class="sr-only">Actions</span>
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-auto">
          <DropdownMenuItem onClick={() => filter.querySelector("dialog")?.showModal()}>Content filter preferences</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem class="text-red-600" onClick={() => remove.querySelector("dialog")?.showModal()}>
            Delete preset
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <div ref={filter} class="contents">
        <FilterDialog />
      </div>
      <div ref={remove} class="contents">
        <DeleteDialog />
      </div>
    </div>
  );
}
