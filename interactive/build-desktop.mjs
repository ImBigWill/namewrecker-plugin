import {buildSync} from "esbuild";
import {writeFileSync,readFileSync,readdirSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {html} from "./widget-build.mjs";
const here=fileURLToPath(new URL(".",import.meta.url));
const out=new URL("../runs/desktop/",import.meta.url);
writeFileSync(new URL("widget.html",out),html);
const {version} = JSON.parse(readFileSync(new URL("../skill/package.json",import.meta.url),"utf8"));
const {metafile} = buildSync({metafile:true,define:{PLUGIN_VERSION:JSON.stringify(version)},
  absWorkingDir:here,entryPoints:["desktop.mjs"],platform:"node",format:"esm",
  target:"node24",bundle:true,legalComments:"eof",
  banner:{js:'import { createRequire } from "node:module";const require=createRequire(import.meta.url);'},
  outfile:fileURLToPath(new URL("server.mjs",out))
});

// Include the upstream license text for every package in the shipped bundle.
const packages = new Set(Object.keys(metafile.inputs)
  .map(file=>file.match(/^(.+?node_modules\/|node_modules\/)((?:@[^/]+\/)?[^/]+)/)?.[0])
  .filter(Boolean));
const notices = [];
for (const dir of [...packages].sort()) {
  const {name,version,license} = JSON.parse(readFileSync(dir+"/package.json","utf8"));
  const files = readdirSync(dir).filter(f=>/^(license|licence|notice|copying)(\..*)?$/i.test(f));
  if (!files.length) throw new Error("Missing license for "+name);
  notices.push(name+" "+version+" ("+license+")", ...files.map(f=>readFileSync(dir+"/"+f,"utf8")));
}
writeFileSync(new URL("THIRD-PARTY-NOTICES.txt",out),notices.join("\n\n"));
