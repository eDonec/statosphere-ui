import type { Children } from "statosphere";
import { Icon } from "../icons/icon";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import type { SonnerLook, SonnerSettings } from "../lib/sonner";
import { type SonnerPlace, runSonner } from "../lib/sonner-view";
import { styleText } from "../lib/style";
import "../styles/sonner.css";

export type {
  SonnerAction,
  SonnerClassNames,
  SonnerContent,
  SonnerOptions,
  SonnerPosition,
  SonnerPromise,
  SonnerSwipe,
  SonnerToast,
  SonnerType,
} from "../lib/sonner";

type Side = "top" | "right" | "bottom" | "left";
type Offset = string | number | Partial<Record<Side, string | number>>;

const offsets = (prefix: string, given: Offset | undefined): string =>
  (["top", "right", "bottom", "left"] as const)
    .map((side) => {
      const value = typeof given === "object" ? given[side] : given;
      return value === undefined ? "" : `--${prefix}-${side}: ${typeof value === "number" ? `${value}px` : value};`;
    })
    .join("");

export interface ToasterProps extends Partial<Omit<SonnerSettings, "look">>, Omit<Props<"section">, "id" | "dir" | "children" | "style"> {
  offset?: Offset;
  mobileOffset?: Offset;
  containerAriaLabel?: string;
  toastOptions?: SonnerLook | null;
  icons?: Partial<Record<"success" | "info" | "warning" | "error" | "loading" | "close", Children>>;
  style?: JSX.Style;
}

export function Toaster({
  id = "",
  position = "bottom-right",
  hotkey = ["altKey", "KeyT"],
  expand = false,
  richColors = false,
  invert = false,
  closeButton = false,
  duration = 4000,
  visibleToasts = 3,
  gap = 14,
  theme = "auto",
  dir = "auto",
  swipeDirections = null,
  offset,
  mobileOffset,
  containerAriaLabel = "Notifications",
  toastOptions = null,
  icons,
  class: extra = "",
  style,
  ...props
}: ToasterProps) {
  const section = $ref<HTMLElement>();
  const look = cn("toaster group", extra);
  let places = $state<SonnerPlace[]>([]);
  $effect(() => runSonner(section, (next) => (places = next)));
  return (
    <section
      ref={section}
      popover="manual"
      tabindex={-1}
      aria-label={`${containerAriaLabel} ${hotkey.join("+").replace(/Key|Digit/g, "")}`}
      aria-live="polite"
      aria-relevant="additions text"
      aria-atomic="false"
      data-sonner={JSON.stringify({
        id,
        position,
        hotkey,
        expand,
        richColors,
        invert,
        closeButton,
        duration,
        visibleToasts,
        gap,
        theme,
        dir,
        swipeDirections,
        look: toastOptions,
      })}
      style={`${offsets("offset", offset)}${offsets("mobile-offset", mobileOffset)}--gap: ${gap}px;${styleText(style)}`}
      {...props}
    >
      <template>
        <i data-for="success">{icons?.success ?? <Icon lucide="CircleCheckIcon" tabler="IconCircleCheck" hugeicons="CheckmarkCircle02Icon" phosphor="CheckCircleIcon" remixicon="RiCheckboxCircleLine" class="size-4" />}</i>
        <i data-for="info">{icons?.info ?? <Icon lucide="InfoIcon" tabler="IconInfoCircle" hugeicons="InformationCircleIcon" phosphor="InfoIcon" remixicon="RiInformationLine" class="size-4" />}</i>
        <i data-for="warning">{icons?.warning ?? <Icon lucide="TriangleAlertIcon" tabler="IconAlertTriangle" hugeicons="Alert02Icon" phosphor="WarningIcon" remixicon="RiErrorWarningLine" class="size-4" />}</i>
        <i data-for="error">{icons?.error ?? <Icon lucide="OctagonXIcon" tabler="IconAlertOctagon" hugeicons="MultiplicationSignCircleIcon" phosphor="XCircleIcon" remixicon="RiCloseCircleLine" class="size-4" />}</i>
        <i data-for="loading">{icons?.loading ?? <Icon lucide="Loader2Icon" tabler="IconLoader" hugeicons="Loading03Icon" phosphor="SpinnerIcon" remixicon="RiLoaderLine" class="size-4 animate-spin" />}</i>
        <i data-for="close">
          {icons?.close ?? (
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          )}
        </i>
      </template>
      {places.map((place) => (
        <ol
          key={place.position}
          data-sonner-toaster=""
          data-position={place.position}
          data-x-position={place.x}
          data-y-position={place.y}
          data-sonner-theme={place.theme}
          dir={place.dir}
          tabindex={-1}
          class={look}
        >
          {place.rows.map((toast) => (
            <li
              key={toast.id}
              data-sonner-toast=""
              data-key={toast.id}
              data-type={toast.type}
              data-styled={`${!toast.unstyled}`}
              data-rich-colors={`${toast.rich}`}
              data-x-position={place.x}
              data-y-position={place.y}
              data-testid={toast.testId}
              tabindex={0}
              class={`cn-toast ${toast.root}`}
              style={toast.style}
            >
              {toast.close && (
                <button type="button" data-close-button="" aria-label={toast.label} class={toast.parts.closeButton} />
              )}
              {toast.pictured && <div data-icon="" data-loader={toast.parts.loader} class={toast.parts.icon} />}
              <div data-content="" class={toast.parts.content}>
                <div data-title="" class={toast.parts.title} />
                {toast.description && <div data-description="" class={toast.parts.description} />}
              </div>
              {toast.give && (
                <button type="button" data-button="" data-cancel="" class={toast.parts.cancelButton} style={toast.cancelButtonStyle}>
                  {toast.give.label}
                </button>
              )}
              {toast.act && (
                <button type="button" data-button="" data-action="" class={toast.parts.actionButton} style={toast.actionButtonStyle}>
                  {toast.act.label}
                </button>
              )}
            </li>
          ))}
        </ol>
      ))}
    </section>
  );
}
