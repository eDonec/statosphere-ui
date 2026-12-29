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
import { type Direction, type Language, Translation } from "../lib/language";

const texts = {
  en: {
    trigger: "Open Drawer",
    title: "Pick a delivery time",
    description: "We'll prepare your order as soon as possible.",
    confirm: "Confirm Delivery Time",
    cancel: "Cancel",
    toastTitle: "Delivery time confirmed",
    asapLabel: "Standard delivery",
    asapDescription: "25–35 min · Driver assigned now",
    asapBadge: "Fastest",
    slot500Label: "5:00 PM – 5:15 PM",
    slot500Description: "Prep starts at 4:45 PM",
    slot530Label: "5:30 PM – 5:45 PM",
    slot530Description: "Good if you're heading home",
    slot600Label: "6:00 PM – 6:15 PM",
    slot600Description: "Most popular · High demand",
    slot630Label: "6:30 PM – 6:45 PM",
    slot630Description: "Last slot before kitchen closes",
  },
  ar: {
    trigger: "فتح الدرج",
    title: "اختر وقت التوصيل",
    description: "سنجهز طلبك في أقرب وقت ممكن.",
    confirm: "تأكيد وقت التوصيل",
    cancel: "إلغاء",
    toastTitle: "تم تأكيد وقت التوصيل",
    asapLabel: "توصيل قياسي",
    asapDescription: "25–35 دقيقة · تم تعيين السائق الآن",
    asapBadge: "الأسرع",
    slot500Label: "5:00 م – 5:15 م",
    slot500Description: "يبدأ التحضير في 4:45 م",
    slot530Label: "5:30 م – 5:45 م",
    slot530Description: "مناسب إذا كنت في الطريق إلى المنزل",
    slot600Label: "6:00 م – 6:15 م",
    slot600Description: "الأكثر شيوعًا · طلب مرتفع",
    slot630Label: "6:30 م – 6:45 م",
    slot630Description: "آخر موعد قبل إغلاق المطبخ",
  },
  he: {
    trigger: "פתח מגירה",
    title: "בחר זמן משלוח",
    description: "נכין את ההזמנה שלך בהקדם האפשרי.",
    confirm: "אשר זמן משלוח",
    cancel: "בטל",
    toastTitle: "זמן המשלוח אושר",
    asapLabel: "משלוח רגיל",
    asapDescription: "25–35 דק׳ · נהג הוקצה כעת",
    asapBadge: "הכי מהיר",
    slot500Label: "17:00 – 17:15",
    slot500Description: "ההכנה מתחילה ב-16:45",
    slot530Label: "17:30 – 17:45",
    slot530Description: "מתאים אם אתה בדרך הביתה",
    slot600Label: "18:00 – 18:15",
    slot600Description: "הפופולרי ביותר · ביקוש גבוה",
    slot630Label: "18:30 – 18:45",
    slot630Description: "המשבצת האחרונה לפני סגירת המטבח",
  },
};

const deliveryTimes = [
  { value: "asap", text: "asap", badge: true },
  { value: "5-00", text: "slot500" },
  { value: "5-30", text: "slot530" },
  { value: "6-00", text: "slot600" },
  { value: "6-30", text: "slot630" },
] as const;

function DeliveryTime({
  side,
  language,
  dir,
}: {
  side: "down" | "right";
  language: Language;
  dir: Direction;
}) {
  const t = texts[language];
  const times = deliveryTimes.map((time) => ({
    value: time.value,
    label: t[`${time.text}Label`],
    description: t[`${time.text}Description`],
    badge: "badge" in time ? t.asapBadge : null,
  }));
  const id = `delivery-${side}-${language}`;
  const isMobile = side === "down";
  let deliveryTime = $state("asap");

  return (
    <div class={isMobile ? "md:hidden" : "max-md:hidden"}>
      <Drawer id={id} showSwipeHandle={isMobile} swipeDirection={side}>
        <DrawerTrigger render={<Button variant="secondary" />}>
          {t.trigger}
        </DrawerTrigger>
        <DrawerContent dir={dir}>
          <DrawerHeader>
            <DrawerTitle>{t.title}</DrawerTitle>
            <DrawerDescription>
              {t.description}
            </DrawerDescription>
          </DrawerHeader>
          <div class="flex-1 scroll-fade overflow-y-auto p-4">
            <RadioGroup
              value={deliveryTime}
              onValueChange={(value) => (deliveryTime = value as string)}
              class="gap-2"
              dir={dir}
            >
              {times.map((time) => (
                <FieldLabel key={time.value} for={`${id}-${time.value}`} dir={dir}>
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldTitle class="flex items-center gap-2">
                        {time.label}
                        {time.badge ? (
                          <Badge variant="secondary">{time.badge}</Badge>
                        ) : null}
                      </FieldTitle>
                      <FieldDescription dir={dir}>{time.description}</FieldDescription>
                    </FieldContent>
                    <RadioGroupItem
                      value={time.value}
                      id={`${id}-${time.value}`}
                      dir={dir}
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
                toast(t.toastTitle, {
                  description: times.find(
                    (time) => time.value === deliveryTime
                  )?.label,
                })
              }
              class="h-[34px]"
            >
              {t.confirm}
            </Button>
            <DrawerClose render={<Button variant="outline" />}>
              {t.cancel}
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export default function DrawerRtl() {
  const { language, dir } = $use(Translation);

  return (
    <>
      <DeliveryTime side="down" language={language} dir={dir} />
      <DeliveryTime side="right" language={language} dir={dir} />
    </>
  );
}
