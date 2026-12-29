export interface ToastActionProps {
  children?: string;
  onClick?: (event: MouseEvent) => void;
  disabled?: boolean;
  "aria-label"?: string;
}

export interface ToastOptions<Data = unknown> {
  id?: string;
  title?: string;
  description?: string;
  type?: string;
  timeout?: number;
  priority?: "low" | "high";
  actionProps?: ToastActionProps;
  data?: Data;
  onClose?: () => void;
  onRemove?: () => void;
}

export interface ToastObject<Data = any> extends ToastOptions<Data> {
  id: string;
  updateKey: number;
  transitionStatus?: "starting" | "ending" | undefined;
  limited?: boolean;
  height?: number;
}

export type ToastUpdate<Data = unknown> = Omit<ToastOptions<Data>, "id">;
type Told<Value, Data> = string | ToastUpdate<Data> | ((value: Value) => string | ToastUpdate<Data>);

export interface ToastPromise<Value, Data = unknown> {
  loading: string | ToastUpdate<Data>;
  success: Told<Value, Data>;
  error: Told<any, Data>;
}

export interface ToastManager {
  name: string;
  add<Data>(options: ToastOptions<Data>): string;
  close(id?: string): void;
  update<Data>(id: string, changes: ToastUpdate<Data>): void;
  promise<Value, Data>(work: Promise<Value>, told: ToastPromise<Value, Data>): Promise<Value>;
}

export type ToastRoom = Pick<ToastManager, "close" | "update"> & { add(options: ToastOptions & { id: string }): void };

const rooms = new Map<string, Set<ToastRoom>>();
const early = new Map<string, ((room: ToastRoom) => void)[]>();
let count = 0;

export function enter(name: string, room: ToastRoom): () => void {
  const all = rooms.get(name) ?? new Set();
  rooms.set(name, all.add(room));
  for (const run of early.get(name) ?? []) run(room);
  early.delete(name);
  return () => void all.delete(room);
}

export function createToastManager(name: string): ToastManager {
  const each = (run: (room: ToastRoom) => void): void => {
    const all = rooms.get(name);
    if (all?.size) all.forEach(run);
    else early.set(name, [...(early.get(name) ?? []), run]);
  };
  const read = <Value>(told: Told<Value, unknown>, value: Value): ToastUpdate => {
    const said = typeof told === "function" ? told(value) : told;
    return typeof said === "string" ? { description: said } : said;
  };
  const manager: ToastManager = {
    name,
    add(options) {
      const id = options.id || `toast-${++count}`;
      each((room) => room.add({ ...options, id }));
      return id;
    },
    close: (id) => each((room) => room.close(id)),
    update: (id, changes) => each((room) => room.update(id, changes)),
    promise(work, { loading, success, error }) {
      const id = manager.add({ ...read(loading, undefined), type: "loading" });
      const end = (type: string, said: ToastUpdate): void => manager.update(id, { timeout: undefined, ...said, type } as ToastUpdate);
      return work.then(
        (value) => {
          end("success", read(success, value));
          return value;
        },
        (reason) => {
          end("error", read(error, reason));
          throw reason;
        },
      );
    },
  };
  return manager;
}

export const toast = createToastManager("toast");
