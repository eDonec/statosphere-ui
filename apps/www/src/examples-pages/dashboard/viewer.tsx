import { Button } from "@statosphere/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@statosphere/ui/drawer";
import { IconTrendingUp } from "@statosphere/ui/icons/tabler";
import { Input } from "@statosphere/ui/input";
import { Label } from "@statosphere/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@statosphere/ui/select";
import { Separator } from "@statosphere/ui/separator";
import type { Section } from "./data";

const types = ["Table of Contents", "Executive Summary", "Technical Approach", "Design", "Capabilities", "Focus Documents", "Narrative", "Cover Page"];
const statuses = ["Done", "In Progress", "Not Started"];
const reviewers = ["Eddie Lake", "Jamik Tashpulatov", "Emily Whalen"];

const Text = ({ id, label, value }: { id: string; label: string; value: string }) => (
  <div class="flex flex-col gap-3">
    <Label for={id}>{label}</Label>
    <Input id={id} value={value} />
  </div>
);

const Choice = ({ id, label, value, options }: { id: string; label: string; value: string; options: readonly string[] }) => (
  <div class="flex flex-col gap-3">
    <Label for={id}>{label}</Label>
    <Select items={options.map((option) => ({ label: option, value: option }))} defaultValue={value}>
      <SelectTrigger id={id} class="w-full">
        <SelectValue placeholder={`Select a ${label.toLowerCase()}`} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem value={option}>{option}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);

export const SectionViewer = ({ item }: { item: Section }) => (
  <Drawer swipeDirection="right">
    <DrawerTrigger render={<Button variant="link" class="w-fit px-0 text-start text-foreground" />}>{item.header}</DrawerTrigger>
    <DrawerContent>
      <DrawerHeader class="gap-1">
        <DrawerTitle>{item.header}</DrawerTitle>
        <DrawerDescription>Showing total visitors for the last 6 months</DrawerDescription>
      </DrawerHeader>
      <div class="flex flex-col gap-4 overflow-y-auto px-4 text-sm">
        <div data-later="chart" class="aspect-video" />
        <Separator />
        <div class="grid gap-2">
          <div class="flex gap-2 leading-none font-medium">
            Trending up by 5.2% this month <IconTrendingUp class="size-4" />
          </div>
          <div class="text-muted-foreground">
            Showing total visitors for the last 6 months. This is just some random text to test the layout. It spans multiple lines and should wrap around.
          </div>
        </div>
        <Separator />
        <form class="flex flex-col gap-4">
          <Text id={`header-${item.id}`} label="Header" value={item.header} />
          <div class="grid grid-cols-2 gap-4">
            <Choice id={`type-${item.id}`} label="Type" value={item.type} options={types} />
            <Choice id={`status-${item.id}`} label="Status" value={item.status} options={statuses} />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <Text id={`target-${item.id}`} label="Target" value={item.target} />
            <Text id={`limit-${item.id}`} label="Limit" value={item.limit} />
          </div>
          <Choice id={`reviewer-${item.id}`} label="Reviewer" value={item.reviewer} options={reviewers} />
        </form>
      </div>
      <DrawerFooter>
        <Button>Submit</Button>
        <DrawerClose render={<Button variant="outline" />}>Done</DrawerClose>
      </DrawerFooter>
    </DrawerContent>
  </Drawer>
);
