import {registerAppTool,registerAppResource,RESOURCE_MIME_TYPE} from "@modelcontextprotocol/ext-apps/server";
import {z} from "zod";
import {exchange,workshop} from "../website/stage/exchange.js";
import {MARK,styles,styleOf} from "./art.js";

const uri="ui://namewrecker/universes-v4.html";
const poster=z.object({name:z.string().max(80),line:z.string().max(120)}).strict();
const copy=z.string().trim().min(1).max(260);
const concept=z.object({
  positioning:copy,reason:copy,risk:copy,test:copy,art:copy,voice:copy,subhead:copy,
  cta:z.string().trim().min(1).max(45),intro:copy,campaign:copy,
  style:z.enum(styles.map(s=>s.key)).optional().describe("Visual treatment that suits this business: "+styles.map(s=>s.key+" ("+s.use+")").join("; ")+". Use a different one for each direction. Defaults to sign, signal, shutter by position."),
  mark:z.string().min(1).max(6000).regex(MARK).optional().describe("One flat silhouette of a real object from this direction, as SVG path data only. Center at 0,0, draw from -100 to 100, filled evenodd. Aim for under 1500 characters.")
}).strict();
export function registerComparison(server, html){
  registerAppResource(server,"Three brand directions",uri,{},async()=>({contents:[
    {uri,mimeType:RESOURCE_MIME_TYPE,text:html,_meta:{ui:{csp:{connectDomains:[],resourceDomains:[]}}}}
  ]}));
  registerAppTool(server,"compare_directions",{
    title:"Compare three brand directions",
    description:"Show three completed Namewrecker posters for the founder to choose from. Only use after developing all three. Exclude private feedback.",
    inputSchema:{
      mode:z.enum(["fresh","keep","challenge"]),
      name:z.string().max(80).describe("Current name, empty for fresh"),
      answers:z.array(z.string().max(600)).length(6).describe("Offer, customer story or empty, convention, ambition, influence, seed (60 characters max)"),
      detail:z.string().max(120).optional(),pick:z.number().int().min(1).max(3),
      concepts:z.array(concept).length(3).optional().describe("For a full workshop include three complete brand directions in poster order, with specific creative rationale, art direction, usable copy and a falsifiable test."),
      posters:z.array(poster).length(3).describe("Practical relief, belonging and rebellion. Repeat the exact locked name in keep mode.")
    },
    annotations:{readOnlyHint:true,openWorldHint:false,destructiveHint:false,idempotentHint:true},
    _meta:{ui:{resourceUri:uri}}
  },async input=>{
    if(input.concepts&&new Set(input.concepts.map(styleOf)).size<3)
      return {isError:true,content:[{type:"text",text:"Give each direction a different style. A direction without one uses sign, signal or shutter by position."}]};
    try{
      const file=exchange(workshop({...input,format:"namewrecker-workshop",version:1}));
      return {structuredContent:input.concepts?{...file,concepts:input.concepts}:file,content:[{type:"text",text:file.posters.map((p,i)=>(i+1)+". "+p.name+" — "+p.line).join("\n")}]};
    }catch{
      return {isError:true,content:[{type:"text",text:"Check the six answers, seed length, three complete posters and any locked name."}]};
    }
  });
}
