import { Badge } from "@statosphere/ui/badge";
import { Button } from "@statosphere/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@statosphere/ui/drawer";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@statosphere/ui/field";
import { toast } from "@statosphere/ui/lib/sonner";
import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group";

const deliveryTimes = [
  {
    value: "asap",
    label: "Standard delivery",
    description: "25–35 min · Driver assigned now",
    badge: "Fastest",
  },
  {
    value: "5-00",
    label: "5:00 PM – 5:15 PM",
    description: "Prep starts at 4:45 PM",
  },
  {
    value: "5-30",
    label: "5:30 PM – 5:45 PM",
    description: "Good if you're heading home",
  },
  {
    value: "6-00",
    label: "6:00 PM – 6:15 PM",
    description: "Most popular · High demand",
  },
  {
    value: "6-30",
    label: "6:30 PM – 6:45 PM",
    description: "Last slot before kitchen closes",
  },
];

function DeliveryTime({ side }: { side: "down" | "right" }) {
  const id = `delivery-${side}`;
  const isMobile = side === "down";
  let deliveryTime = $state("asap");

  return (
    <div class={isMobile ? "md:hidden" : "max-md:hidden"}>
      <Drawer id={id} showSwipeHandle={isMobile} swipeDirection={side}>
        <DrawerTrigger render={<Button variant="secondary" />}>
          Open Drawer
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Pick a delivery time</DrawerTitle>
            <DrawerDescription>
              We'll prepare your order as soon as possible.
            </DrawerDescription>
          </DrawerHeader>
          <div class="flex-1 scroll-fade overflow-y-auto p-4">
            <RadioGroup
              value={deliveryTime}
              onValueChange={(value) => (deliveryTime = value as string)}
              class="gap-2"
            >
              {deliveryTimes.map((time) => (
                <FieldLabel key={time.value} for={`${id}-${time.value}`}>
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldTitle class="flex items-center gap-2">
                        {time.label}
                        {time.badge ? (
                          <Badge variant="secondary">{time.badge}</Badge>
                        ) : null}
                      </FieldTitle>
                      <FieldDescription>{time.description}</FieldDescription>
                    </FieldContent>
                    <RadioGroupItem
                      value={time.value}
                      id={`${id}-${time.value}`}
                    />
                  </Field>
                </FieldLabel>
              ))}
            </RadioGroup>
          </div>
          <DrawerFooter>
            <Button
              commandfor={id}
              command="close"
              onClick={() =>
                toast("Delivery time confirmed", {
                  description: deliveryTimes.find(
                    (time) => time.value === deliveryTime
                  )?.label,
                })
              }
              class="h-[34px]"
            >
              Confirm Delivery Time
            </Button>
            <DrawerClose render={<Button variant="outline" />}>
              Cancel
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export default function DrawerDemo() {
  return (
    <>
      <DeliveryTime side="down" />
      <DeliveryTime side="right" />
    </>
  );
}
