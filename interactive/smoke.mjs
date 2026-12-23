import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {mkdtempSync,rmSync,readFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {StdioClientTransport} from "@modelcontextprotocol/sdk/client/stdio.js";

const version = JSON.parse(readFileSync("skill/package.json")).version;
const dir = mkdtempSync(join(tmpdir(),"namewrecker-"));
const client = new Client({name:"release-test",version});
try {
  execFileSync("python3",["-m","zipfile","-e","runs/Namewrecker-Desktop-"+version+".zip",dir]);
  const root = join(dir,"Namewrecker");
  const manifest = JSON.parse(readFileSync(join(root,".agents/plugins/marketplace.json")));
  assert.equal(manifest.name,"namewrecker-community");
  const cwd = join(root,manifest.plugins[0].source.path);
  assert.equal(JSON.parse(readFileSync(join(cwd,"plugin.json"))).version,version);
  await client.connect(new StdioClientTransport({command:process.execPath,args:["server.mjs"],cwd}));
  const {tools} = await client.listTools();
  assert.deepEqual(tools.map(t=>t.name).sort(),["check_piece","coaching_guide","compare_directions","leap"]);
  const guide = await client.callTool({name:"coaching_guide",arguments:{}});
  assert.match(guide.content[0].text,/No filter/);
  const packet = JSON.parse(readFileSync("skill/references/workshop.md","utf8").split("```json")[1].split("```")[0]);
  const comparison = await client.callTool({name:"compare_directions",arguments:packet});
  assert.ok(!comparison.isError);
  const {resources} = await client.listResources();
  const result = await client.readResource({uri:resources[0].uri});
  assert.match(result.contents[0].text,/<html/i);
  console.log("Packaged plugin passed stdio, guide, workshop and widget checks.");
} finally {
  await client.close();
  rmSync(dir,{recursive:true,force:true});
}
