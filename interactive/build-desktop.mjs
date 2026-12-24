// Copy the server's own source files into one folder. Nothing is compiled, minified or downloaded.
import {mkdirSync,readFileSync,rmSync,writeFileSync} from "node:fs";
import {basename} from "node:path";
import {html} from "./widget-build.mjs";
const out=new URL("../runs/desktop/",import.meta.url);
const root=new URL("../",import.meta.url);
const {version}=JSON.parse(readFileSync(new URL("skill/package.json",root),"utf8"));
const source=["interactive/mcp.mjs","interactive/compare.mjs","interactive/art.js","interactive/art-day.js","interactive/draw.js",
  "tools/leap.mjs","tools/check-piece.mjs","website/stage/exchange.js"];
// The files sit side by side in lib, so point each import there.
const copy=(path,folder)=>readFileSync(new URL(path,root),"utf8")
  .replace(/(from ")(\.[^"]+)(")/g,(_,start,file,end)=>{
    if(!source.some(s=>basename(s)===basename(file)))throw Error(path+" imports "+file+", which is not in the plugin");
    return start+folder+basename(file)+end;
  });
rmSync(out,{recursive:true,force:true});
mkdirSync(new URL("lib/",out),{recursive:true});
writeFileSync(new URL("widget.html",out),html);
for(const path of source)writeFileSync(new URL("lib/"+basename(path),out),copy(path,"./"));
writeFileSync(new URL("server.mjs",out),copy("interactive/desktop.mjs","./lib/")
  .replace(/PLUGIN_VERSION;.*/,()=>JSON.stringify(version)+";"));
