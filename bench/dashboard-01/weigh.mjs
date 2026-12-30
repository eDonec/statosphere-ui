import {readFileSync} from "node:fs";import {gzipSync} from "node:zlib";
const page=process.argv[2]??"view/vega/dashboard-01/index.html";const h=readFileSync("dist/"+page,"utf8");
const seen=new Set();const add=f=>{if(seen.has(f))return;seen.add(f);const s=readFileSync("dist/_stato/"+f,"utf8");for(const m of s.matchAll(/(?:from|import)\s*"\.\/([^"]+\.js)"/g))add(m[1]);};
for(const m of h.matchAll(/_stato\/([\w.-]+\.js)/g))add(m[1]);
const z=f=>gzipSync(readFileSync("dist/_stato/"+f)).length;const rows=[...seen].map(f=>[f,readFileSync("dist/_stato/"+f).length,z(f)]).sort((a,b)=>b[2]-a[2]);
console.log("html",h.length,"gzip",gzipSync(h).length,"rows",(h.match(/data-row=/g)??[]).length);console.log("files",rows.length,"raw",rows.reduce((n,r)=>n+r[1],0),"gzip",rows.reduce((n,r)=>n+r[2],0));for(const r of rows)console.log(r[2],r[1],r[0]);
