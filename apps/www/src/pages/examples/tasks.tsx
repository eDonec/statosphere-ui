import { Picture } from "../../examples-pages/picture";
import { Tasks } from "../../examples-pages/tasks/table";
import { User } from "../../examples-pages/tasks/user";
import { Meta } from "../../shell/meta";
import { Vega } from "../../styles/vega";

export default () => (
  <>
    <Meta title="Tasks" description="A task and issue tracker with a table that sorts, filters and pages in the browser." picture="examples" />
    <Vega />
    <Picture name="tasks" label="Tasks" height={998} />
    <div class="style-vega hidden h-full flex-1 flex-col gap-8 p-8 md:flex">
      <div class="flex items-center justify-between gap-2">
        <div class="flex flex-col gap-1">
          <h2 class="text-2xl font-semibold tracking-tight">Welcome back!</h2>
          <p class="text-muted-foreground">Here's a list of your tasks for this month.</p>
        </div>
        <User />
      </div>
      <Tasks />
    </div>
  </>
);
