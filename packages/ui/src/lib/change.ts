export interface ChangeDetails {
  readonly reason: string;
  readonly event: Event;
  isCanceled: boolean;
  cancel(): void;
}

export const changing = (event: Event, reason = "none"): ChangeDetails => {
  const details = {
    event,
    reason,
    isCanceled: false,
    cancel() {
      details.isCanceled = true;
    },
  };
  return details;
};
