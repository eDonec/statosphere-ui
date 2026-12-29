export type SonnerPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";
export type SonnerType = "normal" | "action" | "success" | "info" | "warning" | "error" | "loading" | "default";
export type SonnerSwipe = "top" | "right" | "bottom" | "left";
export type SonnerContent = string | number | Node | null | undefined | (() => string | number | Node);
export type SonnerClassNames = Partial<
  Record<SonnerType | "toast" | "title" | "description" | "loader" | "closeButton" | "cancelButton" | "actionButton" | "content" | "icon", string>
>;

export interface SonnerAction {
  label: string;
  onClick?: (event: MouseEvent) => void;
}

export interface SonnerOptions {
  id?: number | string;
  toasterId?: string;
  icon?: Node | null;
  richColors?: boolean;
  invert?: boolean;
  closeButton?: boolean;
  dismissible?: boolean;
  description?: SonnerContent;
  duration?: number;
  action?: SonnerAction | Node;
  cancel?: SonnerAction | Node;
  onDismiss?: (toast: SonnerToast) => void;
  onAutoClose?: (toast: SonnerToast) => void;
  cancelButtonStyle?: JSX.Style;
  actionButtonStyle?: JSX.Style;
  style?: JSX.Style;
  unstyled?: boolean;
  class?: string;
  classNames?: SonnerClassNames;
  descriptionClass?: string;
  position?: SonnerPosition;
  testId?: string;
}

export interface SonnerToast extends SonnerOptions {
  id: number | string;
  title?: SonnerContent;
  type?: SonnerType | undefined;
  jsx?: Node;
  promise?: boolean;
}

type Said = SonnerContent | (SonnerOptions & { message: SonnerContent });
type Told<Value> = Said | ((value: Value) => Said | Promise<Said>);

export interface SonnerPromise<Value> extends Omit<SonnerOptions, "description"> {
  loading?: SonnerContent;
  success?: Told<Value>;
  error?: Told<any>;
  description?: SonnerContent | ((value: any) => SonnerContent | Promise<SonnerContent>);
  finally?: () => void | Promise<void>;
}

export interface SonnerSettings {
  id: string;
  position: SonnerPosition;
  hotkey: readonly string[];
  expand: boolean;
  richColors: boolean;
  invert: boolean;
  closeButton: boolean;
  duration: number;
  visibleToasts: number;
  gap: number;
  theme: "light" | "dark" | "system" | "auto";
  dir: "ltr" | "rtl" | "auto";
  swipeDirections: readonly SonnerSwipe[] | null;
  look: SonnerLook | null;
}

export interface SonnerLook {
  class?: string;
  descriptionClass?: string;
  style?: JSX.Style;
  cancelButtonStyle?: JSX.Style;
  actionButtonStyle?: JSX.Style;
  unstyled?: boolean;
  classNames?: SonnerClassNames;
  duration?: number;
  closeButton?: boolean;
  closeButtonAriaLabel?: string;
}

export interface SonnerRoom {
  add(toast: SonnerToast): boolean;
  dismiss(id: number | string): void;
}

const rooms = new Set<SonnerRoom>();
const history = new Map<number | string, SonnerToast>();
const over = new Set<number | string>();
const early = new Set<number | string>();
let count = 1;

export const ended = (id: number | string): void => void over.add(id);

export function enter(room: SonnerRoom): () => void {
  rooms.add(room);
  for (const id of early) if (over.has(id) || room.add(history.get(id)!)) early.delete(id);
  return () => void rooms.delete(room);
}

function create({ message, ...options }: SonnerOptions & { message?: SonnerContent; type?: SonnerType; jsx?: Node; promise?: boolean }): number | string {
  const id = options.id === undefined || options.id === "" ? count++ : options.id;
  const next: SonnerToast = { ...history.get(id), ...options, title: message, id };
  over.delete(id);
  history.set(id, next);
  early.add(id);
  for (const room of rooms) if (room.add(next)) early.delete(id);
  return id;
}

const typed =
  (type: SonnerType) =>
  (message: SonnerContent, options?: SonnerOptions): number | string =>
    create({ ...options, message, type });

function dismiss(id?: number | string): number | string | undefined {
  for (const one of id === undefined ? history.keys() : [id]) {
    over.add(one);
    for (const room of rooms) room.dismiss(one);
  }
  return id;
}

const failed = (value: unknown): value is Response => typeof value === "object" && value !== null && "ok" in value && value.ok === false && "status" in value && typeof value.status === "number";
const extended = (said: Said): said is SonnerOptions & { message: SonnerContent } => typeof said === "object" && said !== null && !(said instanceof Node);

function promise<Value>(work: Promise<Value> | (() => Promise<Value>), told: SonnerPromise<Value> = {}): { unwrap(): Promise<Value> } {
  const { loading, success, error, description, finally: last, ...options } = told;
  let id: number | string | undefined;
  if (loading !== undefined)
    id = create({ ...options, promise: true, type: "loading", message: loading, description: typeof description === "function" ? undefined : description });
  const running = Promise.resolve(typeof work === "function" ? work() : work);
  const tell = async (type: SonnerType, what: Told<any>, value: unknown): Promise<void> => {
    const said = typeof what === "function" ? await what(value) : what;
    const more = typeof description === "function" ? await description(value) : description;
    create({ ...(id === undefined ? options : {}), ...(id === undefined ? {} : { id }), type, description: more as SonnerContent, ...(extended(said) ? said : { message: said }) });
  };
  const shown = running
    .then(
      (value) => {
        if (value instanceof Node) return void create({ id: id!, type: "default", message: value });
        if (failed(value)) return tell("error", error, `HTTP error! status: ${value.status}`);
        if (value instanceof Error) return tell("error", error, value);
        if (success !== undefined) return tell("success", success, value);
        if (id !== undefined) dismiss(id);
      },
      (reason) => {
        if (error !== undefined) return tell("error", error, reason);
        if (id !== undefined) dismiss(id);
      },
    )
    .finally(last);
  shown.catch(() => {});
  return Object.assign(id === undefined ? {} : Object(id), { unwrap: () => shown.then(() => running) });
}

export const toast = Object.assign((message: SonnerContent, options?: SonnerOptions) => create({ ...options, message }), {
  message: (message: SonnerContent, options?: SonnerOptions) => create({ ...options, message }),
  success: typed("success"),
  info: typed("info"),
  warning: typed("warning"),
  error: typed("error"),
  loading: typed("loading"),
  custom(draw: (id: number | string) => Node, options: SonnerOptions = {}) {
    const id = options.id ?? count++;
    return create({ ...options, id, jsx: draw(id) });
  },
  promise,
  dismiss,
  getHistory: () => [...history.values()],
  getToasts: () => [...history.values()].filter(({ id }) => !over.has(id)),
});
