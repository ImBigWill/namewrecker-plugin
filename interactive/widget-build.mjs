import {buildSync} from "esbuild";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {heroCSS} from "./art.js";

const script=buildSync({entryPoints:[fileURLToPath(new URL("widget.js",import.meta.url))],bundle:true,minify:true,write:false}).outputFiles[0].text;
export const html=readFileSync(new URL("widget.html",import.meta.url),"utf8")
  .replace("/*hero*/",()=>heroCSS).replace("/*bundle*/",()=>script.replaceAll("</script","<\\/script"));
