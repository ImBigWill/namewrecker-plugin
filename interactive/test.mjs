import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {once} from "node:events";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {StreamableHTTPClientTransport} from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import {localApp} from "./server.mjs";

const example=JSON.parse(readFileSync("../skill/references/workshop.md","utf8").split("```json")[1].split("```")[0]);
test("local comparison round trip",async t=>{
  const server=localApp().listen(0,"127.0.0.1");
  await once(server,"listening");
  const endpoint=new URL("http://127.0.0.1:"+server.address().port+"/mcp");
  const client=new Client({name:"test",version:"1.0.0"});
  t.after(async()=>{await client.close();server.close()});
  await client.connect(new StreamableHTTPClientTransport(endpoint));
  const {tools}=await client.listTools();
  assert.equal(tools.length,1);
  const uri=tools[0]._meta.ui.resourceUri;
  const {contents}=await client.readResource({uri});
  assert.match(contents[0].text,/Use this direction/);
  assert.equal(contents[0].mimeType,"text/html;profile=mcp-app");
  const call=args=>client.callTool({name:tools[0].name,arguments:args});
  const input={...example,tests:["private data"]};
  const result=await call(input);
  assert.deepEqual(result.structuredContent,example);
  assert.doesNotMatch(JSON.stringify(result),/private data/);
  assert.ok((await call({...input,mode:"keep",name:"Locked"})).isError);
  const locked=await call({...input,mode:"keep",name:"Locked",posters:input.posters.map(p=>({...p,name:"Locked"}))});
  assert.ok(locked.structuredContent.posters.every(p=>p.name==="Locked"));
  assert.ok((await call({...input,pick:4})).isError);
  assert.equal((await fetch(endpoint,{method:"POST",headers:{Origin:"https://other.invalid"}})).status,403);
});

import {book} from "./book.js";
import {createServer} from "./server.mjs";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
const concepts=JSON.parse(readFileSync("example.json","utf8"));
test("complete creative brief survives MCP and rejects missing direction data",async t=>{
  const [a,b]=InMemoryTransport.createLinkedPair();
  const server=createServer(),client=new Client({name:"test",version:"1"});
  await server.connect(a);
  await client.connect(b);
  t.after(()=>client.close());
  const call=items=>client.callTool({name:"compare_directions",arguments:{...example,concepts:items}});
  assert.deepEqual((await call(concepts)).structuredContent.concepts,concepts);
  assert.ok((await call(concepts.slice(1))).isError);
  assert.ok((await call([{...concepts[0],test:" "},...concepts.slice(1)])).isError);
});
test("each book includes only its own direction, escapes input and excludes workshop notes",()=>{
  const file={...example,detail:"PRIVATE",answers:["PRIVATE"]};
  for(let i=0;i<3;i++){
    const html=book(file,concepts,i);
    assert.equal(html.match(/<article/g).length,5);
    assert.ok(html.includes(concepts[i].campaign));
    assert.ok(!html.includes(concepts[(i+1)%3].campaign));
    assert.ok(!html.includes("PRIVATE"));
  }
  const html=book(file,[{...concepts[0],risk:"<script>bad()</script>"}],0);
  assert.doesNotMatch(html,/<script>/);
  assert.match(html,/&lt;script&gt;/);
});

import {poster,hero,object,styles} from "./art.js";
test("a mark must be plain path data",async t=>{
  const [a,b]=InMemoryTransport.createLinkedPair();
  const server=createServer(),client=new Client({name:"test",version:"1"});
  await server.connect(a);
  await client.connect(b);
  t.after(()=>client.close());
  const bad='M0 0"/><script>bad()</script>';
  const call=mark=>client.callTool({name:"compare_directions",arguments:{...example,concepts:concepts.map(c=>({...c,mark}))}});
  assert.ok((await call(bad)).isError);
  assert.ok(!(await call("M-50 0H50V50Z")).isError);
  for(let i=0;i<styles.length;i++)for(const draw of [poster,hero,object])assert.doesNotMatch(draw(i,example.posters[i%3],{...concepts[i%3],mark:bad}),/bad\(\)/);
});
test("posters keep unusual names exact and escape markup",()=>{
  for(const name of ["Straße & Söhne","Café Olé","東京パン","A <b>"])for(let i=0;i<styles.length;i++){
    const art=poster(i,{name,line:"Open late."},{});
    const shown=[...art.matchAll(/<tspan[^>]*>([^<]*)/g)].map(m=>m[1]).join(" ");
    assert.ok(art.includes("aria-label"));
    assert.doesNotMatch(art,/<b>|STRASSE|NaN|undefined|Infinity/);
    if(name==="Straße & Söhne")assert.match(shown,/Straße/);
  }
});
test("each direction can choose its own style and no two may match",async t=>{
  const [a,b]=InMemoryTransport.createLinkedPair();
  const server=createServer(),client=new Client({name:"test",version:"1"});
  await server.connect(a);
  await client.connect(b);
  t.after(()=>client.close());
  const styled=keys=>concepts.map((c,i)=>keys[i]?{...c,style:keys[i]}:c);
  const call=keys=>client.callTool({name:"compare_directions",arguments:{...example,concepts:styled(keys)}});
  const good=await call(["certificate","manual","morning"]);
  assert.deepEqual(good.structuredContent.concepts.map(c=>c.style),["certificate","manual","morning"]);
  assert.ok((await call(["crate","crate","sign"])).isError);
  assert.ok((await call(["signal"])).isError); // second direction defaults to signal
  assert.ok((await call(["neon"])).isError);
  const html=book(example,styled(["crate"]),0);
  assert.ok(html.includes("Crate label"));
  assert.ok(html.includes(styles[4].paper));
});
test("text stays readable on every palette",()=>{
  const lum=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
  const ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05)};
  for(const s of styles){
    assert.ok(ratio(s.ink,s.paper)>=4.5,s.key+" text");
    assert.ok(ratio(s.onAccent,s.accent)>=4.5,s.key+" accent");
  }
});

import {clean} from "./mcp.mjs";
test("tool input is trimmed, limited and stripped of unknown fields",()=>{
  const schema={type:"object",properties:{
    name:{type:"string",minLength:1,maxLength:5},count:{type:"integer",minimum:1,maximum:3},
    list:{type:"array",minItems:1,maxItems:2,items:{type:"string",enum:["a","b"]}}
  },required:["name"]};
  assert.deepEqual(clean(schema,{name:" Bob ",extra:1}),{name:"Bob"});
  assert.deepEqual(clean(schema,{name:"Bob",count:3,list:["a"]}),{name:"Bob",count:3,list:["a"]});
  for(const bad of [null,[],"x",{},{name:" "},{name:"Robert"},{name:1},{name:"Bob",count:4},{name:"Bob",count:1.5},{name:"Bob",list:[]},{name:"Bob",list:["c"]},{name:"Bob",list:["a","a","a"]}])
    assert.throws(()=>clean(schema,bad));
  assert.throws(()=>clean({...schema,additionalProperties:false},{name:"Bob",extra:1}),/unknown field/);
});
