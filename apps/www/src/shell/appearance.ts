import { themeColors } from "../config";

export const appearance = `{const root=document.documentElement,night=matchMedia("(prefers-color-scheme: dark)"),apply=()=>{let theme,layout;try{({theme,layout}=localStorage)}catch{}const dark=theme==="dark"||theme!=="light"&&night.matches;root.classList.toggle("dark",dark);root.classList.toggle("layout-fixed",layout==="fixed");document.querySelector("meta[name=theme-color]").content=dark?"${themeColors.dark}":"${themeColors.light}"};apply();night.addEventListener("change",apply);addEventListener("storage",apply)}`;
