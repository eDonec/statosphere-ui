import { toast } from "@statosphere/ui/lib/toast";
import { Toaster } from "@statosphere/ui/toast";

export default function Page() {
  return (
    <main>
      <button type="button" onClick={() => toast.add({ title: "Event created", description: "Sunday at 9:00" })}>
        Show
      </button>
      <Toaster />
    </main>
  );
}
