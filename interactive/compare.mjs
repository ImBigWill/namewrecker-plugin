import {exchange,workshop} from "../website/stage/exchange.js";
import {MARK,styles,styleOf} from "./art.js";

const uri="ui://namewrecker/universes-v4.html";
const mimeType="text/html;profile=mcp-app";
const text=(maxLength,description)=>({type:"string",maxLength,description});
const filled=(maxLength,description)=>({type:"string",minLength:1,maxLength,description});
const three=(items,description)=>({type:"array",minItems:3,maxItems:3,items,description});
const poster={type:"object",properties:{name:text(80),line:text(120)},required:["name","line"],additionalProperties:false};
const copy=filled(260);
const brief={positioning:copy,reason:copy,risk:copy,test:copy,art:copy,voice:copy,subhead:copy,cta:filled(45),intro:copy,campaign:copy};
const concept={type:"object",properties:{...brief,
  style:{type:"string",enum:styles.map(s=>s.key),description:"Visual treatment that suits this business: "+styles.map(s=>s.key+" ("+s.use+")").join("; ")+". Use a different one for each direction. Defaults to sign, signal, shutter by position."},
  mark:{...filled(6000,"One flat silhouette of a real object from this direction, as SVG path data only. Center at 0,0, draw from -100 to 100, filled evenodd. Aim for under 1500 characters."),pattern:MARK.source}
},required:Object.keys(brief),additionalProperties:false};
export function registerComparison(server, html){
  server.registerResource({uri,name:"Three brand directions",mimeType},()=>(
    {uri,mimeType,text:html,_meta:{ui:{csp:{connectDomains:[],resourceDomains:[]}}}}));
  server.registerTool("compare_directions",{
    title:"Compare three brand directions",
    description:"Show three completed Namewrecker posters for the founder to choose from. Only use after developing all three. Exclude private feedback.",
    inputSchema:{type:"object",properties:{
      mode:{type:"string",enum:["fresh","keep","challenge"]},
      name:text(80,"Current name, empty for fresh"),
      answers:{type:"array",minItems:6,maxItems:6,items:text(600),description:"Offer, customer story or empty, convention, ambition, influence, seed (60 characters max)"},
      detail:text(120),pick:{type:"integer",minimum:1,maximum:3},
      concepts:three(concept,"For a full workshop include three complete brand directions in poster order, with specific creative rationale, art direction, usable copy and a falsifiable test."),
      posters:three(poster,"Practical relief, belonging and rebellion. Repeat the exact locked name in keep mode.")
    },required:["mode","name","answers","pick","posters"]},
    annotations:{readOnlyHint:true,openWorldHint:false,destructiveHint:false,idempotentHint:true},
    _meta:{ui:{resourceUri:uri},"ui/resourceUri":uri}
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
