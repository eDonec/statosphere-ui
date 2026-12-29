import { toast } from "@statosphere/ui/lib/sonner";
import { Toaster } from "@statosphere/ui/sonner";

export default function Page() {
  return (
    <main>
      <button type="button" onClick={() => toast("Event created", { description: "Sunday at 9:00" })}>
        Show
      </button>
      <Toaster />
    </main>
  );
}
