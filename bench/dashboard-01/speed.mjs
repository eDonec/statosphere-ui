import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
const s=spawn(process.execPath,["../../node_modules/statosphere/dist/cli/main.js","preview","--port","47392"],{cwd:"apps/www",stdio:"ignore"});
try{for(let i=0;i<60;i++){if(await fetch("http://localhost:47392/view/vega/sidebar-06/").then(r=>r.ok,()=>false))break;await new Promise(r=>setTimeout(r,500));}
const b=await chromium.launch({channel:"chrome"});
for(const [who,u] of [["ours","http://localhost:47392/view/vega/dashboard-01/"],["theirs","https://ui.shadcn.com/view/new-york-v4/dashboard-01"]]){
 const p=await b.newPage({viewport:{width:1280,height:900}});let js=0;p.on("response",async r=>{if(r.request().resourceType()==="script")js+=(await r.body().catch(()=>"")).length});
 await p.goto(u);await p.waitForTimeout(4000);
 const t=(name,loc)=>loc.evaluate(async(e)=>{e.scrollIntoView({block:"center"});await new Promise(r=>setTimeout(r,300));const a=performance.now();for(const k of ["pointerdown","mousedown","pointerup","mouseup"])e.dispatchEvent(new (k.startsWith("p")?PointerEvent:MouseEvent)(k,{bubbles:true,button:0,pointerType:"mouse"}));e.click();const c=performance.now();await new Promise(r=>requestAnimationFrame(()=>{const m=new MessageChannel();m.port1.onmessage=r;m.port2.postMessage(0)}));return [c-a,performance.now()-a].map(x=>Math.round(x*10)/10)}).then(x=>console.log(who,name,"handlers, first paint ms",x),e=>console.log(who,name,"FAIL",e.message.slice(0,120)));
 for(const n of ["Cover page","Design","Capabilities"]){await t("drawer "+n,p.getByRole("button",{name:n,exact:true}).first());await p.waitForTimeout(900);await p.keyboard.press("Escape");await p.waitForTimeout(900);}
 for(let i=0;i<3;i++){await t("next page",p.getByRole("button",{name:/next page/i}));await p.waitForTimeout(500);}
 console.log(who,"script bytes, decoded",js);await p.close();}
await b.close();}finally{s.kill();}
