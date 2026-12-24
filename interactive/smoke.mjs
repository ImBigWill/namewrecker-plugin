import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {mkdtempSync,rmSync,readFileSync,readdirSync,statSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,relative,resolve} from "node:path";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {StdioClientTransport} from "@modelcontextprotocol/sdk/client/stdio.js";

const version = JSON.parse(readFileSync("skill/package.json")).version;
const dir = mkdtempSync(join(tmpdir(),"namewrecker-"));
// Both packages ship the same server. Start each one the way its host does.
async function exercise(options) {
  const client = new Client({name:"release-test",version});
  try {
    await client.connect(new StdioClientTransport(options));
    assert.equal(client.getServerVersion().version,version);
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
  } finally {
    await client.close();
  }
}
try {
  execFileSync("python3",["-m","zipfile","-e","runs/Namewrecker-Desktop-"+version+".zip",dir]);
  const root = join(dir,"Namewrecker");
  const manifest = JSON.parse(readFileSync(join(root,".agents/plugins/marketplace.json")));
  assert.equal(manifest.name,"namewrecker-community");
  const cwd = join(root,manifest.plugins[0].source.path);
  assert.equal(JSON.parse(readFileSync(join(cwd,"plugin.json"))).version,version);
  await exercise({command:process.execPath,args:["server.mjs"],cwd});

  // Codex installs this copy from GitHub. It must match the ZIP.
  const github = JSON.parse(readFileSync(".agents/plugins/marketplace.json"));
  assert.equal(github.name,"namewrecker-community");
  const codex = resolve(github.plugins[0].source.path);
  const list = path => readdirSync(path,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>relative(path,join(f.parentPath,f.name))).sort();
  assert.deepEqual(list(codex),list(cwd));
  for (const file of list(cwd))
    assert.deepEqual(readFileSync(join(codex,file)),readFileSync(join(cwd,file)),file+" differs from the ZIP");
  await exercise({command:process.execPath,args:["server.mjs"],cwd:codex});

  const market = JSON.parse(readFileSync(".claude-plugin/marketplace.json"));
  assert.equal(market.name,"namewrecker-community");
  const claude = resolve(market.plugins[0].source);
  assert.equal(JSON.parse(readFileSync(join(claude,".claude-plugin/plugin.json"))).version,version);
  const {command,args} = JSON.parse(readFileSync(join(claude,".mcp.json"))).mcpServers.namewrecker;
  assert.equal(command,"node");
  await exercise({command:process.execPath,args:args.map(a=>a.replace("${CLAUDE_PLUGIN_ROOT}",claude)),cwd:dir});
  for (const file of list(cwd).filter(f=>/^(server|widget|lib|skills)/.test(f)))
    assert.deepEqual(readFileSync(join(claude,file)),readFileSync(join(cwd,file)),file+" differs between plugins");
  // The Claude plugin directory holds larger text files for a manual review.
  for (const root of [claude,codex]) for (const file of list(root)) {
    if (!file.endsWith(".png")) assert.ok(statSync(join(root,file)).size < 256*1024,file+" is over 256 KB");
    if (/\.m?js$/.test(file)) for (const [,from] of readFileSync(join(root,file),"utf8").matchAll(/^import .*from "([^"]+)"/gm))
      assert.match(from,/^(\.|node:)/,file+" needs a package");
  }
  console.log("Both plugins passed stdio, guide, workshop and widget checks.");
} finally {
  rmSync(dir,{recursive:true,force:true});
}
