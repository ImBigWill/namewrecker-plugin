import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import {createMcpExpressApp} from "@modelcontextprotocol/sdk/server/express.js";
import {StreamableHTTPServerTransport} from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {fileURLToPath} from "node:url";
import {registerComparison} from "./compare.mjs";
import {html} from "./widget-build.mjs";

export function createServer(){
  const server=new McpServer({name:"namewrecker",version:"0.1.0"});
  registerComparison(server,html);
  return server;
}

export function localApp(){
  const app=createMcpExpressApp({host:"127.0.0.1"});
  app.post("/mcp",async(req,res)=>{
    if(req.headers.origin)return res.sendStatus(403);
    const transport=new StreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true});
    const server=createServer();
    res.on("close",()=>server.close());
    await server.connect(transport);
    await transport.handleRequest(req,res,req.body);
  });
  return app;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  localApp().listen(8766,"127.0.0.1",()=>console.log("http://127.0.0.1:8766/mcp"));
}
