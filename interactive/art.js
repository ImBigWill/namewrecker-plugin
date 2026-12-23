// Visual systems shared by the picker and the brand book. The first three live here, the rest in art-day.js.
import {range,f,id,wrap,fit,label,mark,svg,escape} from "./draw.js";
import {day,dayCSS} from "./art-day.js";
export {MARK,escape} from "./draw.js";
export const styles=[
  {key:"sign",label:"Night sign",use:"late hours, transit, events, a service people need at a bad moment",paper:"#0a1a24",ink:"#f4ead6",accent:"#ffb02e",onAccent:"#0a1a24",font:"'Avenir Next',Avenir,'Segoe UI',sans-serif",type:"A 5 by 7 dot sign for the name. Avenir Next Semibold for headlines",shape:"One lit object under a lamp, cropped by the bottom edge",layout:"Put the name in lights across the top. Leave the dark empty until the object."},
  {key:"signal",label:"Smiling signal",use:"communities, clubs, audio, playful consumer brands",paper:"#cfbaff",ink:"#301260",accent:"#cdff94",onAccent:"#301260",font:"Georgia,serif",type:"Georgia Bold Italic for the name. Georgia Bold for headlines",shape:"A smiling disc sending out rings",layout:"Tilt the name eight degrees. Keep everything else level. Save mint for the disc and one label."},
  {key:"shutter",label:"Shutter print",use:"challengers, activism, streetwear, brands with an enemy",paper:"#ff4b1f",ink:"#14100e",accent:"#cfcbc1",onAccent:"#14100e",font:"Impact,Haettenschweiler,'Arial Narrow Bold',sans-serif",type:"Hand-cut block capitals for the name. Impact for headlines",shape:"A blunt orange sun printed across shutter slats",layout:"Fill the width with the name. Let the slats break the print. Set the line in one solid black band."},
  ...day.map(d=>d.style)
];
// A concept can name its style. Otherwise its position decides.
export const styleOf=(c,i)=>{const n=styles.findIndex(s=>s.key===c?.style);return n<0?i:n};
/* 1. Destination sign */
const glyph={A:"0E11111F111111",B:"1E11111E11111E",C:"0E11101010110E",D:"1E11111111111E",E:"1F10101E10101F",F:"1F10101E101010",G:"0E11101711110F",H:"1111111F111111",I:"0E04040404040E",J:"0702020202120C",K:"11121418141211",L:"1010101010101F",M:"111B1515111111",N:"11191513111111",O:"0E11111111110E",P:"1E11111E101010",Q:"0E11111115120D",R:"1E11111E141211",S:"0F10100E01011E",T:"1F040404040404",U:"1111111111110E",V:"11111111110A04",W:"11111115151B11",X:"11110A040A1111",Y:"11110A04040404",Z:"1F01020408101F",0:"0E11131519110E",1:"040C040404040E",2:"0E11010204081F",3:"1F02040201110E",4:"02060A121F0202",5:"1F101E0101110E",6:"0608101E11110E",7:"1F010204080808",8:"0E11110E11110E",9:"0E11110F01020C","&":"0C12140815120D",".":"00000000000C0C",",":"000000000C0408","'":"0C040800000000","’":"0C040800000000","!":"04040404000004","?":"0E110102040004","-":"0000001F000000"," ":"00000000000000"};
const spells=(name,font)=>[...name].every(c=>c===" "||font[c]||(/[a-z]/.test(c)&&font[c.toUpperCase()]));
function sign(name,x,y,w,h){
  let best;
  for(const chars of range(name.length).map(n=>n+1)){
    const words=name.trim().split(/\s+/);
    if(words.some(k=>k.length>chars))continue;
    const lines=wrap(name,chars),cols=Math.max(...lines.map(l=>l.length))*6-1,rows=lines.length*9-2;
    const pitch=Math.min(w/(cols+2),h/(rows+2));
    if(!best||pitch>best.pitch)best={pitch,lines};
  }
  if(!best||best.pitch<3||!spells(name,glyph))
    return label(name,x+8,y,w-16,h,{fill:"#ffb02e",font:styles[0].font,max:90,middle:true});
  const p=best.pitch,cols=Math.floor(w/p),rows=Math.floor(h/p),dx=x+(w-cols*p)/2,dy=y+(h-rows*p)/2;
  const on=new Set(),top=Math.floor((rows-(best.lines.length*9-2))/2);
  best.lines.forEach((line,n)=>[...line.toUpperCase()].forEach((c,k)=>range(7).forEach(r=>{
    const bits=parseInt(glyph[c].substr(r*2,2),16);
    range(5).forEach(b=>{if(bits>>(4-b)&1)on.add((k*6+b+1)+","+(top+n*9+r))});
  })));
  const dots=(c,lit)=>range(rows).filter(r=>on.has(c+","+r)===lit).map(r=>`M${f(dx+(c+.5)*p)} ${f(dy+(r+.5)*p)}h.01`).join("");
  const stroke=`stroke-width="${f(p*.84)}" stroke-linecap="round"`;
  return `<path d="${range(cols).map(c=>dots(c,false)).join("")}" stroke="#17242b" ${stroke}/>`+
    range(cols).map(c=>{const d=dots(c,true);return d&&`<path class="lit" style="--c:${c}" d="${d}" stroke="#ffb02e" ${stroke}/>`}).join("");
}
function night(w,h,horizon,lampX,d,size,markX,markY){
  const u=id();
  const blocks=range(Math.ceil(w/44)).map(i=>`v${[-26,18,-34,40,-14,12,-30,34][i%8]}h44`).join("");
  return `<defs><linearGradient id="${u}s" x2="0" y2="1"><stop stop-color="#07131b"/><stop offset="1" stop-color="#1d5260"/></linearGradient><linearGradient id="${u}l" x2="0" y2="1"><stop stop-color="#ffd27a" stop-opacity=".85"/><stop offset="1" stop-color="#ffb02e" stop-opacity=".12"/></linearGradient><linearGradient id="${u}m" x2="0" y2="1"><stop stop-color="#ffd27a"/><stop offset=".6" stop-color="#d98a22"/><stop offset="1" stop-color="#8a4d17"/></linearGradient></defs>
<path d="M0 0h${w}v${horizon}H0z" fill="url(#${u}s)"/><path d="M0 ${horizon-22}${blocks}V${h}H0Z" fill="#0b2530"/><path d="M0 ${horizon}h${w}v${h-horizon}H0z" fill="#08161e"/>
<path d="M${lampX-13} ${horizon-86}L${lampX-size*.62} ${h}H${lampX+size*.62}L${lampX+13} ${horizon-86}Z" fill="url(#${u}l)"/>
${d?mark(d,markX,markY,size,`url(#${u}m)`):`<circle cx="${markX}" cy="${markY}" r="${size*.42}" fill="url(#${u}m)"/>`}
<path d="M${w-14} ${h}V${horizon-92}q0-14-14-14H${lampX}" fill="none" stroke="#04090c" stroke-width="8"/><path d="M${lampX-21} ${horizon-106}h42l-7 17h-28z" fill="#04090c"/><path d="M${lampX-14} ${horizon-90}h28v4h-28z" fill="#fff1c9"/>`;
}

/* 2. Smiling signal */
const star=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -32Q2 -3 23 0Q2 3 0 32Q-2 3 -23 0Q-2 -3 0 -32" fill="#301260"/>`;
function disc(d,x,y,r,rings=6){
  const k=r/126;
  return `<g transform="translate(${x} ${y})">${range(rings).map(i=>`<circle r="${f(r+24*k+i*17*k)}" fill="none" stroke="#301260" stroke-width="1.6"/>`).join("")}<circle r="${r}" fill="#cdff94" stroke="#301260" stroke-width="${f(15*k)}"/>${mark(d,0,0,f(224*k),"#301260","turn")}<g transform="scale(${f(k)}) rotate(-14)"><circle r="48" fill="#cfbaff" stroke="#301260" stroke-width="5"/><rect x="-19" y="-23" width="8" height="23" rx="4" fill="#301260"/><rect x="10" y="-23" width="8" height="23" rx="4" fill="#301260"/><path d="M-27 8Q0 48 27 8" fill="none" stroke="#301260" stroke-width="5" stroke-linecap="round"/></g></g>`;
}
function script(name,x,y,w,h){
  const o={max:h*.95,ratio:.56,lead:.92},t=fit(name,w*.94,h*.8,o);
  const last=t.lines.at(-1),wide=Math.min(w*.94,[...last].length*t.size*.5),top=y+(h-t.height)/2,base=top+t.size*(.86+(t.lines.length-1)*.92);
  return `<g transform="rotate(-8 ${x+w/2} ${y+h/2})"><text text-anchor="middle" fill="#301260" font-family="Georgia,serif" font-style="italic" font-weight="900" font-size="${t.size}" letter-spacing="${f(-t.size*.045)}">${t.lines.map((l,i)=>`<tspan x="${x+w/2}" y="${f(top+t.size*(.86+i*.92))}">${escape(l)}</tspan>`).join("")}</text><path transform="translate(${f(x+w/2-wide*.36)} ${f(base+t.size*.2)}) scale(${f(wide/300)} ${f(t.size/90)})" d="M0 4Q110 22 267 -6Q120 37 0 4" fill="#301260"/></g>`;
}

/* 3. Cut letters across a shutter */
const cut={A:[10,"3,0 7,0 10,14 6.5,14 6,11 4,11 3.5,14 0,14|4.4,8 5.6,8 5,4.2"],B:[10,"0,0 8,0 9.6,1.8 9.6,5.4 8.4,6.8 10,8.4 10,12.2 8.2,14 0,14|3.6,3 6.2,3 6.2,5.4 3.6,5.4|3.6,8.4 6.4,8.4 6.4,11 3.6,11"],C:[10,"2,0 8,0 10,2 10,5.2 6.4,5.2 6.4,3.3 3.7,3.3 3.7,10.7 6.4,10.7 6.4,8.8 10,8.8 10,12 8,14 2,14 0,12 0,2"],D:[10,"0,0 7.5,0 10,2.6 10,11.4 7.5,14 0,14|3.7,3.3 6.3,3.3 6.3,10.7 3.7,10.7"],E:[8.8,"0,0 8.6,0 8.6,3.2 3.7,3.2 3.7,5.4 7.8,5.4 7.8,8.4 3.7,8.4 3.7,10.8 8.8,10.8 8.8,14 0,14"],F:[8.8,"0,0 8.8,0 8.8,3.3 3.7,3.3 3.7,5.8 7.8,5.8 7.8,8.9 3.7,8.9 3.7,14 0,14"],G:[10,"2,0 8,0 10,2 10,4.8 6.4,4.8 6.4,3.3 3.7,3.3 3.7,10.7 6.4,10.7 6.4,9.2 5.2,9.2 5.2,6.4 10,6.4 10,12 8,14 2,14 0,12 0,2"],H:[10,"0,0 3.6,0 3.6,5.2 6.4,5.2 6.4,0 10,0 10,14 6.4,14 6.4,8.6 3.6,8.6 3.6,14 0,14"],I:[3.8,"0,0 3.8,0 3.8,14 0,14"],J:[8.6,"4.9,0 8.6,0 8.6,12 6.8,14 1.8,14 0,12 0,8.8 3.4,8.8 3.4,10.7 4.9,10.7"],K:[10,"0,0 3.6,0 3.6,5 6.4,0 10,0 6.6,6.6 10,14 6.2,14 3.6,8.6 3.6,14 0,14"],L:[8.6,"0,0 3.8,0 3.8,10.6 8.6,10.6 8.6,14 0,14"],M:[12.5,"0,0 4,0 6.2,6 8.5,0 12.5,0 12.5,14 9,14 9,7 7.2,12 5.3,12 3.5,7 3.5,14 0,14"],N:[10,"0,0 3.6,0 6.5,7 6.5,0 10,0 10,14 6.5,14 3.5,7 3.5,14 0,14"],O:[10,"2,0 8,0 10,2 10,12 8,14 2,14 0,12 0,2|3.7,3.3 6.3,3.3 6.3,10.7 3.7,10.7"],P:[10,"0,0 8,0 10,2 10,7 8,9 3.7,9 3.7,14 0,14|3.7,3 6.4,3 6.4,6 3.7,6"],Q:[10.4,"2,0 8,0 10,2 10,11 9.2,12 10.4,13.6 8,15 6.6,14 2,14 0,12 0,2|3.7,3.3 6.3,3.3 6.3,10.7 3.7,10.7"],R:[10,"0,0 8,0 10,2 10,6.6 8.4,8 10,14 6.3,14 5,8.8 3.6,8.8 3.6,14 0,14|3.6,3 6.4,3 6.4,5.9 3.6,5.9"],S:[10,"2,0 8,0 10,2 10,4.6 6.4,4.6 6.4,3.2 3.7,3.2 3.7,5.2 8.4,5.8 10,7.6 10,12 8,14 2,14 0,12 0,9.2 3.6,9.2 3.6,10.8 6.3,10.8 6.3,8.8 1.6,8 0,6.2 0,2"],T:[10,"0,0 10,0 10,3.4 6.9,3.4 6.9,14 3.1,14 3.1,3.4 0,3.4"],U:[10,"0,0 3.7,0 3.7,10.7 6.3,10.7 6.3,0 10,0 10,12 8,14 2,14 0,12"],V:[10,"0,0 3.7,0 5,8.5 6.3,0 10,0 6.9,14 3.1,14"],W:[13,"0,0 3.4,0 4.1,8.4 5.2,3 7.8,3 8.9,8.4 9.6,0 13,0 11.3,14 7.7,14 6.5,9 5.3,14 1.7,14"],X:[10,"0,0 3.9,0 5,3.6 6.1,0 10,0 7.1,7 10,14 6.1,14 5,10.4 3.9,14 0,14 2.9,7"],Y:[10,"0,0 3.8,0 5,4.6 6.2,0 10,0 6.9,8.6 6.9,14 3.1,14 3.1,8.6"],Z:[9.4,"0,0 9.4,0 9.4,3.4 4.4,10.6 9.4,10.6 9.4,14 0,14 0,10.6 5,3.4 0,3.4"],0:[10,"2,0 8,0 10,2 10,12 8,14 2,14 0,12 0,2|3.7,3.3 6.3,3.3 6.3,10.7 3.7,10.7"],1:[5.4,"1.2,0 5.4,0 5.4,14 1.7,14 1.7,4 0,4 0,1.6"],2:[10,"2,0 8,0 10,2 10,6 4.2,10.6 10,10.6 10,14 0,14 0,9.6 6.4,5 6.4,3.3 3.6,3.3 3.6,5 0,5 0,2"],3:[10,"0,0 10,0 10,3 7,5.6 8.4,5.6 10,7.4 10,12 8,14 2,14 0,12 0,9.4 3.6,9.4 3.6,10.8 6.4,10.8 6.4,8.2 3,8.2 3,5.6 5.4,3.2 0,3.2"],4:[10,"4.6,0 8.4,0 8.4,8 10,8 10,11 8.4,11 8.4,14 4.9,14 4.9,11 0,11 0,8|4.9,8 4.9,4 3,8"],5:[10,"0,0 9.6,0 9.6,3.2 3.5,3.2 3.5,5.2 8,5.2 10,7.2 10,12 8,14 2,14 0,12 0,9.6 3.5,9.6 3.5,10.8 6.4,10.8 6.4,8.2 0,8.2"],6:[10,"2,0 8,0 10,2 10,4.4 6.4,4.4 6.4,3.2 3.6,3.2 3.6,5.4 8,5.4 10,7.4 10,12 8,14 2,14 0,12 0,2|3.6,8.3 6.4,8.3 6.4,11 3.6,11"],7:[10,"0,0 10,0 10,3.4 6.4,14 2.6,14 6,3.4 0,3.4"],8:[10,"2,0 8,0 10,2 10,5.4 8.8,6.8 10,8.4 10,12 8,14 2,14 0,12 0,8.4 1.2,6.8 0,5.4 0,2|3.6,3 6.4,3 6.4,5.4 3.6,5.4|3.6,8.4 6.4,8.4 6.4,11 3.6,11"],9:[10,"8,14 2,14 0,12 0,9.6 3.6,9.6 3.6,10.8 6.4,10.8 6.4,8.6 2,8.6 0,6.6 0,2 2,0 8,0 10,2 10,12|3.6,3 6.4,3 6.4,5.7 3.6,5.7"],".":[3.6,"0,10.6 3.6,10.6 3.6,14 0,14"],"'":[3.4,"0,0 3.4,0 2.4,5 .8,5"],"’":[3.4,"0,0 3.4,0 2.4,5 .8,5"],"-":[6,"0,5.6 6,5.6 6,8.6 0,8.6"],"!":[3.8,"0,0 3.8,0 3.2,9 .6,9|.2,10.6 3.6,10.6 3.6,14 .2,14"]};
let seed=7;
const jit=n=>((seed=seed*16807%2147483647)/2147483647-.5)*2*n;
const advance=line=>[...line.toUpperCase()].reduce((n,c)=>n+(c===" "?4:cut[c][0])+.75,-.75);
function cutLine(line,x,y,w,h){
  const sy=h/14,sx=Math.min(w/advance(line),sy*1.35);
  let at=0,d="";
  for(const c of line.toUpperCase()){
    if(c===" "){at+=4.75;continue}
    for(const shape of cut[c][1].split("|"))d+="M"+shape.split(" ").map(q=>{const [a,b]=q.split(",").map(Number);return f(x+(at+a+jit(.16))*sx)+" "+f(y+(b+jit(.2))*sy)}).join("L")+"Z";
    at+=cut[c][0]+.75;
  }
  return `<path d="${d}" fill="#14100e" fill-rule="evenodd"/>`;
}
const plain=(name,x,y,w,h)=>label(name,x,y,w,h,{fill:"#14100e",font:styles[2].font,weight:400,ratio:.58,max:h,middle:true});
function cutBlock(name,x,y,w,h,most=3){
  if(!spells(name,cut))return plain(name,x,y,w,h);
  const words=name.trim().split(/\s+/);let best;
  for(const n of range(Math.min(most,words.length)).map(i=>i+1)){
    const total=name.length;let lines=[""];
    for(const word of words){
      const now=lines.at(-1);
      if(now&&lines.length<n&&(now.length+word.length/2>total/n))lines.push(word);else lines[lines.length-1]=now?now+" "+word:word;
    }
    const high=(h-(lines.length-1)*h*.06)/lines.length,score=Math.min(high/14,...lines.map(l=>w/advance(l)*1.5));
    if(!best||score>best.score)best={score,lines,high};
  }
  if(best.score<1.6)return plain(name,x,y,w,h);
  const high=Math.min(best.high,...best.lines.map(l=>w/advance(l)*14*2.1));
  const top=y+(h-high*best.lines.length-h*.06*(best.lines.length-1))/2;
  return best.lines.map((l,i)=>cutLine(l,x,top+i*(high+h*.06),w,high)).join("");
}
const point=(r,a)=>f(r*Math.cos(a))+" "+f(r*Math.sin(a));
function sun(d,x,y,r){
  const rays=range(18).map(i=>{const a=i*Math.PI/9,b=r*(1.55+jit(.08));return "M"+point(r*1.14,a-.085)+"L"+point(b,a-.075)+"L"+point(b,a+.075)+"L"+point(r*1.14,a+.085)+"Z"}).join("");
  return `<g transform="translate(${x} ${y})"><path d="${rays}" fill="#ff4b1f"/><circle r="${f(r*1.05)}" fill="#ff4b1f"/>${mark(d,0,0,f(r*1.9),"#14100e")}</g>`;
}
function shutter(w,h,slat,art){
  const u=id(),n=Math.ceil(h/slat);
  return `<defs><g id="${u}">${art}</g>${range(n).map(i=>`<clipPath id="${u}_${i}"><rect y="${f(i*slat)}" width="${w}" height="${f(slat+.4)}"/></clipPath>`).join("")}</defs><rect width="${w}" height="${h}" fill="#cfcbc1"/>${range(n).map(i=>`<g clip-path="url(#${u}_${i})"><use href="#${u}" x="${f(jit(3))}"/></g>`).join("")}${range(n).map(i=>`<path d="M0 ${f(i*slat)}h${w}v${f(slat*.13)}H0z" fill="#14100e" opacity=".34"/><path d="M0 ${f(i*slat+slat*.13)}h${w}v${f(slat*.12)}H0z" fill="#fff" opacity=".4"/>`).join("")}`;
}
function uprising(p,d){
  const words=p.name.trim().split(/\s+/),trio=words.length===3&&[...words[1]].length<4&&spells(p.name,cut);
  const name=trio?cutLine(words[0],16,18,368,150)+cutLine(words[1],16,186,112,62)+cutLine(words[2],16,392,368,132):
    words.length===2&&spells(p.name,cut)?cutLine(words[0],16,20,368,132)+cutLine(words[1],16,390,368,132):cutBlock(p.name,16,20,368,250);
  const split=trio||(words.length===2&&spells(p.name,cut));
  return shutter(400,600,25,sun(d,trio?262:200,split?270:392,split?108:92)+name)+`<path d="M0 536L400 530V600H0Z" fill="#14100e"/>`+
    label(p.line,200,540,372,56,{fill:"#fff",font:styles[2].font,weight:400,anchor:"middle",ratio:.45,max:25,middle:true});
}

/* What the picker and book use */
export function poster(i,p,c={}){
  if(i>2)return day[i-3].poster(p,c);
  seed=7;
  const body=i===0?
    `<path d="M0 0h400v600H0z" fill="#050a0d"/>${sign(p.name,12,14,376,226)}<svg y="252" width="400" height="348" viewBox="0 0 400 348">${night(400,348,150,330,c.mark,330,236,262)}</svg>${label(p.line,20,268,270,88,{fill:"#f4ead6",font:styles[0].font,weight:600,max:25,ratio:.56})}`:
  i===1?
    `<path d="M0 0h400v600H0z" fill="#cfbaff"/><svg width="400" height="458">${disc(c.mark,200,302,126)}</svg><path d="M0 0h400v128H0z" fill="#cfbaff"/>${script(p.name,18,14,364,128)}${star(44,176,.95)}${star(360,196,.66)}${star(54,428,.75)}<path d="M0 456h400v144H0z" fill="#cfbaff"/>${label(p.line,200,464,356,74,{fill:"#301260",font:"Georgia,serif",anchor:"middle",max:27,ratio:.56,middle:true})}${c.cta?`<rect x="44" y="550" width="312" height="34" rx="17" fill="#cdff94"/>${label(c.cta,200,554,284,26,{fill:"#301260",font:"'Courier New',monospace",anchor:"middle",max:16,ratio:.61,middle:true})}`:""}`:
    uprising(p,c.mark);
  return svg(400,600,body,p.name+". "+p.line);
}
export function hero(i,p,c){
  if(i>2)return day[i-3].hero(p,c);
  seed=7;
  const words=`<h3>${escape(p.line)}</h3><p>${escape(c.subhead)}</p><span class="cta">${escape(c.cta)}</span>`;
  if(i===0)return `<div class="hero hero0"><div class="band">${svg(760,120,`<path d="M0 0h760v120H0z" fill="#050a0d"/>${sign(p.name,14,10,732,100)}`,p.name)}</div><div class="say">${words}</div><div class="pic">${svg(400,330,night(400,330,190,226,c.mark,230,226,222))}</div></div>`;
  if(i===1)return `<div class="hero hero1"><div class="pic">${svg(400,400,disc(c.mark,170,200,142,7))}</div><div class="say">${svg(400,150,script(p.name,8,6,384,136),p.name)}${words}</div></div>`;
  return `<div class="hero hero2"><div class="band gate">${svg(760,230,shutter(760,230,23,sun(c.mark,650,112,78)+cutBlock(p.name,22,20,520,186,2)),p.name)}</div><div class="say">${words}</div></div>`;
}
// One real thing per direction: a pocket card, a pinned notice, a shop door
export function object(i,p,c){
  if(i>2)return day[i-3].object(p,c);
  seed=7;
  if(i===0)return svg(760,400,`<path d="M0 0h760v400H0z" fill="#51666b"/>
<g transform="translate(34 70) rotate(-5)"><rect x="6" y="9" width="350" height="228" rx="16" opacity=".35"/><rect width="350" height="228" rx="16" fill="#050a0d"/>${sign(p.name,14,12,322,112)}${label(p.line,22,136,300,76,{fill:"#f4ead6",font:styles[0].font,weight:600,max:23,ratio:.56})}</g>
<g transform="translate(382 82) rotate(4)"><rect x="6" y="9" width="350" height="228" rx="16" opacity=".35"/><rect width="350" height="228" rx="16" fill="#ffb02e"/><svg width="350" height="228">${mark(c.mark,270,176,210,"#0a1a24")}</svg>${label(c.cta,22,20,210,90,{fill:"#0a1a24",font:styles[0].font,max:40,ratio:.58})}</g>`,"Pocket card, front and back");
  if(i===1)return svg(760,400,`<path d="M0 0h760v400H0z" fill="#a46844"/>${range(420).map(j=>`<circle cx="${f(j*73.33%760)}" cy="${f(j*j*.386%400)}" r="${j%4+.5}" fill="#441b10" opacity=".18"/>`).join("")}
<g transform="translate(215 34) rotate(-4)"><path d="M7 9h320v330H7z" opacity=".3"/><path d="M0 0h320v330H0z" fill="#cfbaff"/>${script(p.name,14,24,292,104)}<path d="M20 146h280" stroke="#301260" stroke-width="2"/>${label(p.line,22,156,276,78,{fill:"#301260",font:"Georgia,serif",max:25,ratio:.56,middle:true})}<path d="M0 246h320v84H0z" fill="#cdff94"/>${label(c.cta,22,256,190,64,{fill:"#301260",font:"'Courier New',monospace",max:20,ratio:.61,middle:true})}${disc(c.mark,268,288,32,0)}<circle cx="162" cy="14" r="11" fill="#301260"/><circle cx="158" cy="10" r="4" fill="#fff4d6"/></g>`,"Notice pinned to a board");
  return svg(760,400,`<path d="M0 0h760v400H0z" fill="#4b4640"/><path d="M150 0h460v400H150z" fill="#26211e"/><path d="M184 0h392v400H184z" fill="#0b0f12"/><path d="M184 270L454 0h70L184 340z" fill="#fff" opacity=".07"/><path d="M593 170v96" stroke="#cfcbc1" stroke-width="10" stroke-linecap="round"/><g transform="translate(262 22) rotate(-2.4)"><path d="M4 6h238v357H4z" opacity=".5"/>${poster(2,p,c).replace("<svg ",'<svg width="238" height="357" ')}<path d="M-14 -6l58 -10 4 20-58 10zM196 -8l58 8-3 20-58-8z" fill="#efe5be" opacity=".85"/></g>`,"Poster taped to a shop door");
}
export const heroCSS=`.hero{overflow:hidden;display:grid;grid-template-columns:1fr 1fr;align-items:center}.hero :not(svg)>svg{display:block;width:100%;height:auto}.hero .band{grid-column:1/-1}.hero .say{padding:clamp(18px,4vw,34px)}.hero h3{margin:0 0 10px;font-size:clamp(24px,4.4vw,40px);line-height:1.04;font-weight:700;overflow-wrap:anywhere}.hero p{margin:0 0 18px;font:16px/1.4 system-ui,sans-serif}.hero .cta{display:inline-block;padding:10px 18px;font:700 15px system-ui,sans-serif}
.hero0{background:#0a1a24;color:#f4ead6}.hero0 h3{font-family:'Avenir Next',Avenir,'Segoe UI',sans-serif;font-weight:600}.hero0 .cta{background:#ffb02e;color:#0a1a24;border-radius:99px}.hero0 .pic{align-self:end}
.hero1{background:#cfbaff;color:#301260;grid-template-columns:.85fr 1fr}.hero1 .pic{margin-left:-14%}.hero1 h3{font-family:Georgia,serif;font-size:clamp(21px,3.4vw,31px);margin-top:14px}.hero1 .cta{background:#cdff94;border:2px solid;border-radius:30px}
.hero2{background:#ff4b1f;color:#14100e;grid-template-columns:1fr}.hero2 .band{border-bottom:12px solid #14100e}.hero2 h3{font-family:Impact,Haettenschweiler,'Arial Narrow Bold',sans-serif;font-weight:400;font-size:clamp(30px,6vw,54px);max-width:14em}.hero2 .cta{background:#14100e;color:#fff}
@media(max-width:520px){.hero,.hero1{grid-template-columns:1fr}.hero1 .pic{margin:0 0 -8% -18%}.hero1 .say{grid-row:1}}`+dayCSS;
