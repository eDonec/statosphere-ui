import login01 from "./login-01/page";
import login02 from "./login-02/page";
import login03 from "./login-03/page";
import login04 from "./login-04/page";
import login05 from "./login-05/page";
import signup01 from "./signup-01/page";
import signup02 from "./signup-02/page";
import signup03 from "./signup-03/page";
import signup04 from "./signup-04/page";
import signup05 from "./signup-05/page";

export const blocks: Readonly<Record<string, () => JSX.Element>> = {
  "login-01": login01,
  "login-02": login02,
  "login-03": login03,
  "login-04": login04,
  "login-05": login05,
  "signup-01": signup01,
  "signup-02": signup02,
  "signup-03": signup03,
  "signup-04": signup04,
  "signup-05": signup05,
};
