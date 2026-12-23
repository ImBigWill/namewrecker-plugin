// Shared drawing helpers. Pure strings, no DOM.
// A mark is SVG path data drawn from -100 to 100, filled evenodd.
export const MARK=/^[MLHVCSQTAZmlhvcsqtaz0-9 ,.\-]+$/;
export const escape=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
export const range=n=>Array.from({length:n},(_,i)=>i);
export const f=n=>+n.toFixed(2);
let uid=0;
export const id=()=>"u"+uid++;

/* Text without a DOM: conservative width estimates, wrapped to a box */
export function wrap(text,chars){
  const lines=[];let line="";
  for(let word of text.trim().split(/\s+/)){
    while([...word].length>chars){
      if(line){lines.push(line);line=""}
      lines.push([...word].slice(0,chars).join(""));word=[...word].slice(chars).join("");
    }
    if(line&&(line+" "+word).length>chars){lines.push(line);line=word}else line=line?line+" "+word:word;
  }
  return line?[...lines,line]:lines;
}
export function fit(text,w,h,{max=60,ratio=.6,lead=1.08}={}){
  const longest=Math.max(...text.split(/\s+/).map(x=>[...x].length));
  const wide=c=>/[^\u0000-\u024f\u2010-\u2026]/.test(c)?1.05/ratio:1;
  const stretch=[...text].reduce((n,c)=>n+wide(c),0)/[...text].length;
  for(let size=max;size>5;size-=.5){
    const chars=Math.floor(w/(size*ratio*stretch));
    if(chars<1||(chars<longest&&size>max*.3))continue;
    let lines=wrap(text,chars);
    for(let n=chars-1;n>=longest&&lines.length>1;n--){const even=wrap(text,n);if(even.length>lines.length)break;lines=even}
    if(lines.length*size*lead<=h)return {size,lines,height:lines.length*size*lead};
  }
  const lines=wrap(text,Math.max(1,Math.floor(w/(5*ratio*stretch))));
  return {size:5,lines,height:lines.length*5*lead};
}
export function label(text,x,y,w,h,{fill,font,weight=700,anchor="start",style="",middle=false,...o}){
  const t=fit(text,w,h,o),lead=o.lead||1.08,top=y+(middle?(h-t.height)/2:0);
  return `<text fill="${fill}" font-family="${escape(font)}" font-weight="${weight}" font-size="${t.size}" text-anchor="${anchor}" style="${style}">${t.lines.map((l,i)=>`<tspan x="${x}" y="${f(top+t.size*(.86+i*lead))}">${escape(l)}</tspan>`).join("")}</text>`;
}
export function mark(d,x,y,size,fill,cls=""){
  if(!d||!MARK.test(d))return "";
  return `<svg x="${f(x-size/2)}" y="${f(y-size/2)}" width="${size}" height="${size}" viewBox="-100 -100 200 200"><g class="${cls}"><path d="${d}" fill="${fill}" fill-rule="evenodd"/></g></svg>`;
}
export const svg=(w,h,body,title,extra="")=>`<svg viewBox="0 0 ${w} ${h}" ${title?`role="img" aria-label="${escape(title)}"`:'aria-hidden="true"'} ${extra}>${body}</svg>`;
