import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@statosphere/ui/item"
import { Slider } from "@statosphere/ui/slider"
import { Switch } from "@statosphere/ui/switch"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@statosphere/ui/toggle-group"
import { Icon } from "@statosphere/ui/icons"

const SCENES = {
  cooking: { brightness: [90], colorTemp: [70], volume: [30], fade: [0] },
  dining: { brightness: [50], colorTemp: [40], volume: [20], fade: [60] },
  nightlight: { brightness: [15], colorTemp: [20], volume: [0], fade: [80] },
  focus: { brightness: [100], colorTemp: [85], volume: [0], fade: [0] },
}

export function KitchenIsland() {
  let enabled = $state(true)
  let scene = $state<keyof typeof SCENES>("cooking")
  let brightness = $state([90])
  let colorTemp = $state([70])
  let volume = $state([30])
  let fade = $state([0])

  const choose = (next: keyof typeof SCENES) => {
    scene = next
    brightness = SCENES[next].brightness
    colorTemp = SCENES[next].colorTemp
    volume = SCENES[next].volume
    fade = SCENES[next].fade
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Kitchen Island</CardTitle>
        <CardDescription>Hue Color Ambient</CardDescription>
        <CardAction>
          <Switch checked={enabled} onCheckedChange={(next) => (enabled = next)} />
        </CardAction>
      </CardHeader>
      <CardContent class="flex flex-col gap-4">
        <div class="flex flex-col gap-2">
          <span class="sr-only">Scenes</span>
          <ToggleGroup
            value={[scene]}
            onValueChange={([next]) =>
              choose((next as keyof typeof SCENES) ?? "cooking")
            }
            variant="outline"
            spacing={1}
            class="flex-wrap"
          >
            <ToggleGroupItem value="cooking" disabled={!enabled}>
              Cooking
            </ToggleGroupItem>
            <ToggleGroupItem value="dining" disabled={!enabled}>
              Dining
            </ToggleGroupItem>
            <ToggleGroupItem value="nightlight" disabled={!enabled}>
              Nightlight
            </ToggleGroupItem>
            <ToggleGroupItem value="focus" disabled={!enabled}>
              Focus
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        <ItemGroup>
          <Item size="sm" variant="outline">
            <ItemMedia variant="icon">
              <Icon
                lucide="SunIcon"
                tabler="IconSun"
                hugeicons="Sun03Icon"
                phosphor="SunIcon"
                remixicon="RiSunLine"
              />
            </ItemMedia>
            <ItemContent class="flex-row items-center gap-3">
              <ItemTitle class="shrink-0">Brightness</ItemTitle>
            </ItemContent>
            <ItemActions class="flex-1">
              <Slider
                value={brightness}
                onValueChange={(value) => (brightness = value as number[])}
                max={100}
                disabled={!enabled}
                class="w-full"
              />
            </ItemActions>
          </Item>
          <Item size="sm" variant="outline">
            <ItemMedia variant="icon">
              <Icon
                lucide="ThermometerIcon"
                tabler="IconThermometer"
                hugeicons="ThermometerWarmIcon"
                phosphor="ThermometerIcon"
                remixicon="RiThermometerLine"
              />
            </ItemMedia>
            <ItemContent class="flex-row items-center gap-3">
              <ItemTitle class="shrink-0">Color Temp</ItemTitle>
            </ItemContent>
            <ItemActions class="flex-1">
              <Slider
                value={colorTemp}
                onValueChange={(value) => (colorTemp = value as number[])}
                max={100}
                disabled={!enabled}
              />
            </ItemActions>
          </Item>
          <Item size="sm" variant="outline">
            <ItemMedia variant="icon">
              <Icon
                lucide="Volume2Icon"
                tabler="IconVolume"
                hugeicons="VolumeHighIcon"
                phosphor="SpeakerHighIcon"
                remixicon="RiVolumeUpLine"
              />
            </ItemMedia>
            <ItemContent class="flex-row items-center gap-3">
              <ItemTitle class="shrink-0">Volume</ItemTitle>
            </ItemContent>
            <ItemActions class="flex-1">
              <Slider
                value={volume}
                onValueChange={(value) => (volume = value as number[])}
                max={100}
                disabled={!enabled}
              />
            </ItemActions>
          </Item>
          <Item size="sm" variant="outline">
            <ItemMedia variant="icon">
              <Icon
                lucide="TimerIcon"
                tabler="IconClock"
                hugeicons="Clock03Icon"
                phosphor="TimerIcon"
                remixicon="RiTimerLine"
              />
            </ItemMedia>
            <ItemContent class="flex-row items-center gap-3">
              <ItemTitle class="shrink-0">Fade</ItemTitle>
            </ItemContent>
            <ItemActions class="flex-1">
              <Slider
                value={fade}
                onValueChange={(value) => (fade = value as number[])}
                max={100}
                disabled={!enabled}
              />
            </ItemActions>
          </Item>
        </ItemGroup>
      </CardContent>
    </Card>
  )
}
