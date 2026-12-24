import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import {StdioServerTransport} from "@modelcontextprotocol/sdk/server/stdio.js";
import {z} from "zod";
import {readFileSync, readdirSync} from "node:fs";
import {registerLeap} from "../tools/leap.mjs";
import {registerPieceCheck} from "../tools/check-piece.mjs";
import {registerComparison} from "./compare.mjs";

const read = path => readFileSync(new URL(path,import.meta.url),"utf8");
const version=PLUGIN_VERSION; // Set by build-desktop.mjs
const base="./skills/namewrecker/";
const guide=read(base+"SKILL.md").replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/,"").trimStart();
const topics=readdirSync(new URL(base+"references/",import.meta.url))
  .filter(file=>file.endsWith(".md")).map(file=>file.slice(0,-3)).sort();
const server=new McpServer({name:"namewrecker",version},{
  instructions:"For a naming or branding session call coaching_guide first, even when asking a question. Stay clean unless the person asks for No filter or a roast. Then keep that voice through follow-ups until switched off, and open each verdict with uncensored profanity and a joke specific to the name. Respect locked names and keep customer copy separate. When creating a name or copy, including a fixed-name campaign or a rename challenger, run leap and then check_piece with the same briefCues on that turn. Resume after a clarifying question. Keep locked names exact. Skip creative tools for intake and pure assessment. Show three finished directions using compare_directions."
});
server.registerTool("coaching_guide",{
  title:"Open the Namewrecker coaching guide",
  description:"First step for naming and branding. Omit topic to start. Use a reference topic only when needed.",
  inputSchema:{topic:z.enum(topics).optional()},
  annotations:{readOnlyHint:true,openWorldHint:false,destructiveHint:false,idempotentHint:true}
},async({topic})=>({content:[{type:"text",text:topic ? read(base+"references/"+topic+".md") : guide}]}));
registerLeap(server,z);
registerPieceCheck(server,z);
registerComparison(server,read("./widget.html"));
await server.connect(new StdioServerTransport());
