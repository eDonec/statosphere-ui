import { RtlComponents } from "../../examples-pages/rtl";
import { Meta } from "../../shell/meta";
import { Nova } from "../../styles/nova";

export default function Rtl() {
  return (
    <>
      <Meta title="RTL" description="RTL example page with right-to-left language support." picture="examples" />
      <Nova />
      <RtlComponents />
    </>
  );
}
