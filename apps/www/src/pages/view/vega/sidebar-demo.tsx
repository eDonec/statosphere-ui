import Example from "../../../examples/sidebar-demo";
import { Meta } from "../../../shell/meta";
import { Nova } from "../../../styles/nova";

export default function View() {
  return (
    <div class="style-nova bg-background">
      <Meta title="sidebar-demo" description="A sidebar that collapses to icons." picture="site" />
      <Nova />
      <Example />
    </div>
  );
}
