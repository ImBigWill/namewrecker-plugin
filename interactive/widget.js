import {book} from "./book.js";
import {styles,styleOf,poster,hero,object} from "./art.js";
import {App} from "@modelcontextprotocol/ext-apps";
import {workshop,exchange} from "../website/stage/exchange.js";
const app=new App({name:"Namewrecker",version:"0.1.0"});
const main=document.querySelector("main"), status=document.querySelector("#status"), choose=document.querySelector("#choose");
function node(tag,text){
  const el=document.createElement(tag);
  el.textContent=text;
  return el;
}
const detail=document.querySelector("#detail"), download=document.querySelector("#book"), fallback=document.querySelector("textarea");
function showConcept(file,concepts,i){
  const c=concepts[i],k=styleOf(c,i),s=styles[k],p=file.posters[i];
  detail.hidden=download.hidden=false;
  const show=document.createElement("div"),notes=node("div",""),more=node("details","");
  show.innerHTML=hero(k,p,c)+object(k,p,c); // art.js escapes all copy and checks the mark
  notes.className="notes";
  more.append(node("summary","Visual identity, voice and launch plan"));
  for(const color of [s.paper,s.ink,s.accent]){
    const dot=node("i","");
    dot.style.background=color;
    more.append(dot,node("small",color+" "));
  }
  for(const [key,value] of [["Type",s.type],["Art direction",c.art],["Voice",c.voice],["Spoken intro",c.intro],["Campaign",c.campaign],["Test",c.test]]){
    more.append(node("small",key),node("p",value));
  }
  notes.append(node("small","WHO IT’S FOR"),node("p",c.positioning),node("small","THE CASE FOR IT"),node("p",c.reason),node("small","THE CATCH"),node("p",c.risk),more);
  detail.replaceChildren(show,notes);
  download.onclick=async()=>{
    const text=book(file,concepts,i);
    const resource={uri:"file:///namewrecker-brand-book.html",mimeType:"text/html",text};
    try{
      const response=await app.downloadFile({contents:[{type:"resource",resource}]},{timeout:8000});
      if(response.isError)throw Error();
    }catch{
      if(file.pick!==i+1 || !detail.contains(more))return;
      status.textContent="Download unavailable or canceled. Copy the HTML below into a .html file, or ask for a brand book in chat.";
      fallback.hidden=false;
      fallback.value=text;
      fallback.select();
    }
  };
}
app.ontoolresult=result=>{
  detail.hidden=download.hidden=fallback.hidden=true;
  fallback.value="";
  const concepts=result.structuredContent?.concepts;
  main.replaceChildren();
  choose.disabled=true;
  let file;
  try{file=exchange(workshop(result.structuredContent))}
  catch{status.textContent="Please complete the three directions in chat.";return}
  const select=i=>{
    file.pick=i+1;
    fallback.hidden=true;
    if(concepts?.length===3)showConcept(file,concepts,i);
    [...main.children].forEach((el,j)=>el.setAttribute("aria-pressed",String(i===j)));
    status.textContent="Selected · "+file.pick+" / "+file.posters[i].name;
    choose.disabled=false;
  };
  file.posters.forEach((p,i)=>{
    const b=node("button","");
    b.innerHTML=poster(styleOf(concepts?.[i],i),p,concepts?.[i]);
    b.append(node("span",p.name));
    b.onclick=()=>select(i);
    main.append(b);
  });
  select(file.pick-1);
  choose.onclick=async()=>{
    const pick=file.pick;
    choose.disabled=true;
    try{
      await app.updateModelContext({structuredContent:{...file,...(concepts?{concepts:concepts.map(({mark,...c})=>c)}:{})},content:[{type:"text",text:"Founder selected poster "+pick+". Preserve this selection. Export only the standard workshop fields to the studio. Keep concepts for the brand book."}]});
      if(file.pick===pick)status.textContent="Direction "+pick+" selected. Ask for your studio file in chat.";
    }catch{
      status.textContent="Tell the assistant you chose poster "+pick+".";
      choose.disabled=false;
    }
  };
};
app.connect().catch(()=>{status.textContent="Open this comparison in a compatible assistant."});
