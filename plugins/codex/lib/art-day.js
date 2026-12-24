// Four daylight systems: certificate, crate, manual and morning.
import {range,f,id,fit,label,mark,svg,escape,MARK} from "./draw.js";
const say=(p,c)=>`<h3>${escape(p.line)}</h3><p>${escape(c.subhead)}</p><span class="cta">${escape(c.cta)}</span>`;
const okay=(d,other)=>d&&MARK.test(d)?d:other;
const latin=s=>/^[\u0000-\u024f\u2010-\u2026]+$/.test(s);

/* Certificate: engraved rosettes */
const G={paper:"#dcebdc",ink:"#0f3d33",accent:"#ff9470",font:"Didot,'Bodoni MT','Bodoni 72',Georgia,serif"};
function curve(r,a,n){
  return "M"+range(240).map(i=>{const t=i*Math.PI/120,k=r*(1-a+a*Math.cos(n*t));return f(k*Math.cos(t))+" "+f(k*Math.sin(t))}).join("L")+"Z";
}
function rosette(x,y,r,d,{line=G.ink,disc=G.ink,fig=G.paper}={}){
  const ring=(size,a,n,copies,w,cls="")=>{const u=id();return `<g class="${cls}"><path id="${u}" d="${curve(size,a,n)}" fill="none" stroke="${line}" stroke-width="${f(w)}"/>${range(copies-1).map(i=>`<use href="#${u}" transform="rotate(${f((i+1)*360/n/copies)})"/>`).join("")}</g>`};
  const w=Math.max(.35,r/210);
  return `<g transform="translate(${x} ${y})">${ring(r,.1,16,9,w)}${ring(r*.86,.17,10,12,w,"turn")}${ring(r*.62,.1,14,7,w)}<circle r="${f(r*.47)}" fill="${G.accent}"/><circle r="${f(r*.435)}" fill="${disc}"/>${d?mark(d,0,0,f(r*.6),fig):`<circle r="${f(r*.16)}" fill="${fig}"/>`}</g>`;
}
function braid(w,h,b=20){
  const u=id(),wave=k=>`M-10 ${b/2}`+range(6).map(i=>`q5 ${(i%2?1:-1)*k} 10 0`).join(""),
  tile=[17,11,5,-5,-11,-17].map(k=>`<path d="${wave(k)}" fill="none" stroke="${G.ink}" stroke-width=".7"/>`).join("");
  const strip=(len,t)=>`<rect width="${len}" height="${b}" fill="url(#${u})" transform="${t}"/>`;
  const corner=(x,y)=>`<rect x="${x}" y="${y}" width="${b}" height="${b}" fill="${G.ink}"/><circle cx="${x+b/2}" cy="${y+b/2}" r="${b*.27}" fill="${G.accent}"/>`;
  return `<defs><pattern id="${u}" width="20" height="${b}" patternUnits="userSpaceOnUse">${tile}</pattern></defs>${strip(w,"translate(0 0)")}${strip(w,`translate(0 ${h-b})`)}${strip(h,`translate(${b} 0) rotate(90)`)}${strip(h,`translate(${w} 0) rotate(90)`)}${corner(0,0)}${corner(w-b,0)}${corner(0,h-b)}${corner(w-b,h-b)}<path d="M${b} ${b}H${w-b}V${h-b}H${b}Z" fill="none" stroke="${G.ink}" stroke-width="1.6"/>`;
}
const title=(name,x,y,w,h,o={})=>label(name,x,y,w,h,{fill:G.ink,font:G.font,anchor:"middle",max:84,ratio:.6,lead:1,middle:true,...o});
const certificate={
  style:{key:"certificate",label:"Certificate",use:"money, law, insurance, anything sold on trust",...G,onAccent:G.ink,type:"Didot Bold for the name. Didot for headlines",shape:"An engraved rosette around one solid seal",layout:"Center everything inside the braided border. Keep the fine lines away from the words. Use coral only on the seal."},
  poster:(p,c)=>svg(400,600,`<path d="M0 0h400v600H0z" fill="${G.paper}"/><g transform="translate(14 14)">${braid(372,572)}</g>${title(p.name,200,50,308,132)}${rosette(200,330,142,c.mark)}<path d="M150 484h100" stroke="${G.ink}"/>${title(p.line,200,490,300,70,{weight:400,max:25,ratio:.54,lead:1.12})}`,p.name+". "+p.line),
  hero:(p,c)=>`<div class="hero hero3"><div class="say">${svg(400,120,label(p.name,0,4,396,112,{fill:G.ink,font:G.font,max:66,ratio:.6,lead:1,middle:true}),p.name)}${say(p,c)}</div><div class="pic">${svg(400,420,rosette(236,210,226,c.mark))}</div></div>`,
  object:(p,c)=>svg(760,400,`<path d="M0 0h760v400H0z" fill="#0f3d33"/><g opacity=".16">${rosette(80,360,300,"",{line:G.paper,disc:"#0f3d33"})}</g><g transform="translate(92 52) rotate(-2.5 288 148)"><path d="M6 10h576v296H6z" opacity=".3"/><path d="M0 0h576v296H0z" fill="#f3f7ee"/>${label(p.name,30,24,300,72,{fill:G.ink,font:G.font,max:38,ratio:.6,lead:1})}<path d="M30 226h330" stroke="${G.ink}" stroke-width=".8"/>${label(p.line,30,234,360,46,{fill:G.ink,font:G.font,weight:400,max:19,ratio:.54})}<g transform="translate(424 22)"><path d="M0 0h126v154H0z" fill="${G.paper}" stroke="#f3f7ee" stroke-width="7" stroke-dasharray="0 10.8" stroke-linecap="round"/><path d="M8 8h110v138H8z" fill="none" stroke="${G.ink}"/>${rosette(63,66,51,c.mark)}${title(p.name,63,120,102,24,{max:13})}</g></g>`,"Stamped envelope")
};

/* Crate: arched name, sunburst and ribbon */
const C={paper:"#ffce3a",ink:"#561030",accent:"#ff7350",font:"Superclarendon,'Cooper Black','Rockwell Extra Bold',Rockwell,Georgia,serif"};
const rays=(r,n=20)=>`<path class="turn" d="${range(n).map(i=>{const a=i*2*Math.PI/n,b=a+Math.PI/n;return `M0 0L${f(r*Math.cos(a))} ${f(r*Math.sin(a))}L${f(r*Math.cos(b))} ${f(r*Math.sin(b))}Z`}).join("")}" fill="#ffe27f"/>`;
function fruit(d,x,y,r){
  return `<g transform="translate(${x} ${y})"><path d="M0 ${f(-r*.94)}C${f(-r*.1)} ${f(-r*1.35)} ${f(-r*.6)} ${f(-r*1.42)} ${f(-r*.82)} ${f(-r*1.14)}C${f(-r*.55)} ${f(-r*.86)} ${f(-r*.2)} ${f(-r*.84)} 0 ${f(-r*.94)}C${f(r*.1)} ${f(-r*1.35)} ${f(r*.6)} ${f(-r*1.42)} ${f(r*.82)} ${f(-r*1.14)}C${f(r*.55)} ${f(-r*.86)} ${f(r*.2)} ${f(-r*.84)} 0 ${f(-r*.94)}Z" fill="#23794a" stroke="${C.ink}" stroke-width="${f(r*.045)}"/><circle r="${r}" fill="${C.accent}" stroke="${C.ink}" stroke-width="${f(r*.055)}"/><path d="M${f(-r*.82)} ${f(-r*.12)}A${f(r*.83)} ${f(r*.83)} 0 0 1 ${f(-r*.3)} ${f(-r*.77)}" fill="none" stroke="#ffd9b8" stroke-width="${f(r*.07)}" stroke-linecap="round"/>${d?mark(d,0,f(r*.04),f(r*1.3),C.ink):`<circle r="${f(r*.4)}" fill="none" stroke="${C.ink}" stroke-width="${f(r*.12)}"/>`}</g>`;
}
function arch(name,x,y,r,max,fill=C.accent){
  const span=r*1.9,size=Math.min(max,span/([...name].length*.76)),u=id(),a=1.36;
  if(size<max*.42||!latin(name))return "";
  const t=(dx,dy,paint)=>`<text transform="translate(${dx} ${dy})" ${paint} font-family="${escape(C.font)}" font-weight="900" font-size="${f(size)}" text-anchor="middle"><textPath href="#${u}" startOffset="50%"><tspan>${escape(name)}</tspan></textPath></text>`;
  const s=f(size*.075),edge=`stroke="${C.ink}" stroke-width="${f(size*.13)}" stroke-linejoin="round"`;
  return `<defs><path id="${u}" d="M${f(x-r*Math.sin(a))} ${f(y-r*Math.cos(a))}A${r} ${r} 0 0 1 ${f(x+r*Math.sin(a))} ${f(y-r*Math.cos(a))}"/></defs>${t(s,s,`fill="${C.ink}" ${edge}`)}${t(0,0,`fill="${C.ink}" ${edge}`)}${t(0,0,`fill="${fill}"`)}`;
}
const slab=(t,x,y,w,h,o={})=>label(t,x,y,w,h,{fill:C.ink,font:C.font,weight:900,anchor:"middle",max:58,ratio:.74,lead:1.02,middle:true,...o});
const ribbon=(line,x,y,w,h)=>`<path d="M${x} ${y+12}h46v${h}H${x}l16 -${h/2}ZM${x+w} ${y+12}h-46v${h}h46l-16 -${h/2}Z" fill="#8f2340"/><path d="M${x+24} ${y}H${x+w-24}V${y+h}H${x+24}Z" fill="${C.ink}"/>${slab(line,x+w/2,y+4,w-72,h-8,{fill:"#fff1c4",weight:700,max:23,ratio:.68,lead:1.12})}`;
const crateFace=(p,c)=>{
  const top=arch(p.name,200,292,196,76);
  return `<path d="M0 0h400v600H0z" fill="${C.paper}"/><svg width="400" height="600"><g transform="translate(200 308)">${rays(520)}</g></svg>${top||slab(p.name,200,28,356,140)}${fruit(c.mark,200,top?318:338,top?122:112)}${ribbon(p.line,10,482,380,82)}<path d="M9 9h382v582H9z" fill="none" stroke="${C.ink}" stroke-width="6"/>`;
};
const crate={
  style:{key:"crate",label:"Crate label",use:"food, drink, farms, makers, packaged goods",...C,onAccent:C.ink,type:"Superclarendon Black for the name. Superclarendon Bold for headlines",shape:"One round piece of produce with two leaves, in front of a sunburst",layout:"Arch the name over the round. Put the line on the ribbon. Fill the sheet to its border."},
  poster:(p,c)=>svg(400,600,crateFace(p,c),p.name+". "+p.line),
  hero:(p,c)=>`<div class="hero hero4"><div class="pic">${svg(400,430,`<g transform="translate(200 250)">${rays(1100)}</g>${arch(p.name,200,252,186,66)||slab(p.name,200,14,370,100)}${fruit(c.mark,200,286,112)}`,p.name)}</div><div class="say">${say(p,c)}</div></div>`,
  object:(p,c)=>{
    const u=id();
    const can=(x,y,s)=>`<use href="#${u}" transform="translate(${x} ${y}) scale(${s})"/>`;
    return svg(760,400,`<defs><linearGradient id="${u}s"><stop stop-color="#30081a" stop-opacity=".62"/><stop offset=".22" stop-color="#fff" stop-opacity=".12"/><stop offset=".38" stop-color="#fff" stop-opacity=".34"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#30081a" stop-opacity=".66"/></linearGradient><clipPath id="${u}c"><path d="M0 34Q120 62 240 34V292Q120 320 0 292Z"/></clipPath><g id="${u}"><path d="M0 20V306Q120 338 240 306V20Z" fill="#b9bdc0"/><g clip-path="url(#${u}c)"><path d="M0 0h240v330H0z" fill="${C.paper}"/><g transform="translate(120 190)">${rays(240)}</g>${arch(p.name,120,184,112,42)||slab(p.name,120,58,204,56,{max:34})}${fruit(c.mark,120,196,58)}<path d="M0 268Q120 296 240 268V330H0Z" fill="${C.ink}"/></g><path d="M0 20V306Q120 338 240 306V20Z" fill="url(#${u}s)"/><ellipse cx="120" cy="20" rx="120" ry="18" fill="#dfe2e3"/><ellipse cx="120" cy="21" rx="108" ry="14" fill="#a5abaf"/><ellipse cx="120" cy="23" rx="94" ry="10" fill="#c9cdcf"/></g></defs><path d="M0 0h760v400H0z" fill="#23794a"/><path d="M0 330h760v70H0z" fill="#8a5a34"/><path d="M0 330h760v8H0z" fill="#b57c4c"/><ellipse cx="380" cy="368" rx="330" ry="16" opacity=".3"/>${can(50,72,.86)}${can(504,72,.86)}${can(256,30,1.03)}`,"Labels on a shelf of tins");
  }
};

/* Manual: one exploded drawing */
const M={paper:"#f1f4f7",ink:"#1626c9",accent:"#ffdf3d",font:"'Helvetica Neue',Helvetica,Arial,sans-serif"};
const block="M-70 -70H70V70H-70ZM-30 -30V30H30V-30Z";
const iso="matrix(.866 .5 -.866 .5 0 0)";
function solid(d,x,y,s,depth,face,side){
  const u=id(),n=Math.ceil(depth/1.2);
  return `<defs><path id="${u}" d="${d}" fill-rule="evenodd" transform="${iso} scale(${s})"/></defs>${range(n).map(i=>`<use href="#${u}" x="${x}" y="${f(y+depth-i*depth/n)}" fill="${side}"/>`).join("")}<use href="#${u}" x="${x}" y="${y}" fill="${face}" stroke="${side}" stroke-width="${f(.9/s)}" stroke-linejoin="round"/>`;
}
function exploded(raw,x,y,s,gap){
  const d=okay(raw,block),plate="M-108 -108H108V108H-108Z",at=(dy,body)=>`<g transform="translate(${x} ${y+dy}) ${iso} scale(${s})">${body}</g>`,w=f(1.3/s);
  const wide=187*s,tall=108*s;
  return `${solid(plate,x,y+gap*1.5,s,12*s,M.accent,M.ink)}${at(gap*.55,`<path d="${plate}" fill="${M.paper}" fill-opacity=".86" stroke="${M.ink}" stroke-width="${w}"/>${range(9).map(i=>`<path d="M-108 ${-86.4+i*21.6}H108M${-86.4+i*21.6} -108V108" stroke="${M.ink}" stroke-width="${f(w*.35)}"/>`).join("")}`)}${at(-gap*.35,`<path d="${plate}" fill="${M.paper}" fill-opacity=".7" stroke="${M.ink}" stroke-width="${w}"/><path d="${d}" fill="none" stroke="${M.ink}" stroke-width="${w}" stroke-dasharray="${f(4*w)} ${f(3*w)}"/>`)}<path d="M${f(x-wide)} ${f(y-gap*.35)}V${f(y+gap*1.5)}M${f(x+wide)} ${f(y-gap*.35)}V${f(y+gap*1.5)}M${x} ${f(y-gap*.35+tall)}V${f(y+gap*1.5+tall)}" stroke="${M.ink}" stroke-width="1.1" stroke-dasharray="2 4"/>${solid(d,x,y-gap*1.35,s,20*s,M.ink,"#0a1480")}`;
}
const bold=(t,x,y,w,h,o={})=>label(t,x,y,w,h,{fill:M.ink,font:M.font,max:88,ratio:.61,lead:.94,style:"letter-spacing:-.035em",...o});
const manual={
  style:{key:"manual",label:"Exploded view",use:"software, hardware, tools, technical or process-driven services",...M,onAccent:M.ink,type:"Helvetica Neue Bold for the name. Helvetica Neue Medium for headlines",shape:"One solid object lifted off the layers that make it",layout:"Hang the name from the top left. Leave air around the drawing. Use a single ink and let yellow mark the base."},
  poster:(p,c)=>svg(400,600,`<path d="M0 0h400v600H0z" fill="${M.paper}"/>${bold(p.name,22,20,356,150)}${exploded(c.mark,200,322,.84,72)}<path d="M22 530h356" stroke="${M.ink}" stroke-width="1.4"/>${bold(p.line,22,538,356,48,{max:21,weight:500,ratio:.54,lead:1.12,style:""})}`,p.name+". "+p.line),
  hero:(p,c)=>`<div class="hero hero5"><div class="say">${svg(400,90,bold(p.name,0,4,396,82,{max:46,middle:true}),p.name)}${say(p,c)}</div><div class="pic">${svg(400,440,exploded(c.mark,200,206,.9,76))}</div></div>`,
  object:(p,c)=>{
    // A carton: left face carries the name, right face the line, top the mark
    const s=168,h=138,X=380,Y=204,dx=f(s*.866),dy=s/2;
    return svg(760,400,`<path d="M0 0h760v400H0z" fill="${M.accent}"/><path d="M${X} ${Y+h}l150 24l${dx} ${-dy}l-150 -24z" fill="${M.ink}" opacity=".16"/><path d="M${X} ${Y}l${-dx} ${-dy}v${h}l${dx} ${dy}z" fill="#fff"/><path d="M${X} ${Y}l${dx} ${-dy}v${h}l${-dx} ${dy}z" fill="${M.ink}"/><path d="M${X} ${Y}l${-dx} ${-dy}l${dx} ${-dy}l${dx} ${dy}z" fill="#dfe5ee"/><g transform="translate(${X} ${Y-dy}) ${iso} scale(.7)">${mark(okay(c.mark,block),0,0,200,M.ink)}</g><g transform="matrix(.866 .5 0 1 ${f(X-dx)} ${Y-dy})">${bold(p.name,14,12,s-28,h-28,{max:44,middle:true})}</g><g transform="matrix(.866 -.5 0 1 ${X} ${Y})">${bold(p.line,16,14,s-32,h-30,{fill:"#fff",max:22,weight:500,ratio:.56,lead:1.14,style:""})}</g><path d="M${X} ${Y}v${h}M${X} ${Y}l${-dx} ${-dy}M${X} ${Y}l${dx} ${-dy}" stroke="#0a1480" stroke-width="1.2" fill="none"/>`,"Printed carton");
  }
};

/* Morning: one object in window light */
const W={paper:"#efb8a0",ink:"#40203a",accent:"#fff0c2",font:"Optima,Candara,'Gill Sans',sans-serif"};
const cup="M-60 -60H60V40Q60 80 20 80H-20Q-60 80 -60 40Z";
function room(w,h,table,x,size,raw,lx=0,ls=1){
  const d=okay(raw,cup),u=id(),y=table-size*.36;
  const panes=range(6).map(i=>{const a=i%2,b=Math.floor(i/2);return `<path d="M${a*92} ${b*104}h82v94h-82z"/>`}).join("");
  const leaf=(x,y,r,s)=>`<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0Q26 -30 84 0Q26 30 0 0Z"/>`;
  const stem=range(6).map(i=>leaf(-10+i*17,250-i*42,-78+i*9,.92-i*.05)+leaf(-4+i*17,244-i*42,8+i*5,.88-i*.05)).join("");
  return `<defs><linearGradient id="${u}w" x2="1" y2="1"><stop stop-color="#e5a28c"/><stop offset="1" stop-color="#f6c9b0"/></linearGradient><linearGradient id="${u}o" x2="1" y2=".4"><stop stop-color="#6d3a5d"/><stop offset="1" stop-color="${W.ink}"/></linearGradient><filter id="${u}b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter><clipPath id="${u}c"><path d="M0 0h${w}v${table}H0z"/></clipPath></defs>
<path d="M0 0h${w}v${h}H0z" fill="url(#${u}w)"/><g clip-path="url(#${u}c)"><g transform="translate(${lx} ${f(table-332*ls)}) skewY(12) scale(${ls})"><g fill="${W.accent}" filter="url(#${u}b)">${panes}</g><g fill="#e2a58e" opacity=".62" filter="url(#${u}b)" transform="translate(34 52)">${stem}</g></g><g opacity=".3" filter="url(#${u}b)">${mark(d,f(x+size*.17),f(y+size*.05),size,"#6d2f45")}</g></g>
<path d="M0 ${table}h${w}v${h-table}H0z" fill="#fbe3cf"/><path d="M0 ${table}h${w}v5H0z" fill="#fff6e2"/><ellipse cx="${f(x+size*.1)}" cy="${table+9}" rx="${f(size*.44)}" ry="7" fill="#a85f58" opacity=".4" filter="url(#${u}b)"/>${mark(d,x,y,size,`url(#${u}o)`)}`;
}
const soft=(t,x,y,w,h,o={})=>label(t,x,y,w,h,{fill:W.ink,font:W.font,weight:400,max:80,ratio:.55,lead:.98,...o});
const morning={
  style:{key:"morning",label:"Morning light",use:"care, wellness, home, education, calm professional services",...W,onAccent:W.ink,type:"Optima Regular for the name. Optima Regular for headlines",shape:"One dark object on a table, with window light behind it",layout:"Set the name on the bare wall. Give the object half the sheet. Let the light do the decorating."},
  poster:(p,c)=>svg(400,600,`${room(400,600,484,214,236,c.mark,112,1)}${soft(p.name,26,26,348,136)}${soft(p.line,26,508,348,76,{max:25,ratio:.51,lead:1.14,middle:true})}`,p.name+". "+p.line),
  hero:(p,c)=>`<div class="hero hero6"><div class="pic">${svg(760,290,`${room(760,290,246,560,200,c.mark,430,.86)}${soft(p.name,34,26,370,140,{max:66})}`,p.name)}</div><div class="say">${say(p,c)}</div></div>`,
  object:(p,c)=>{
    const u=id();
    return svg(760,400,`<defs><filter id="${u}"><feGaussianBlur stdDeviation="3"/></filter><linearGradient id="${u}g" x2="1"><stop stop-color="#fff8e8"/><stop offset=".55" stop-color="#fff3da"/><stop offset="1" stop-color="#e9cdb8"/></linearGradient></defs><path d="M0 0h760v400H0z" fill="#e5a28c"/><g transform="translate(270 -30) skewY(14)" fill="${W.accent}" filter="url(#${u})"><path d="M0 0h150v190H0zM168 0h150v190H168zM0 208h150v190H0zM168 208h150v190H168z"/></g><path d="M290 128h232l16 258H292z" fill="#7a3a48" opacity=".3" filter="url(#${u})" transform="translate(26 14)"/><path d="M330 134C334 34 356 34 380 34S426 34 430 134" fill="none" stroke="#e9cdb8" stroke-width="13"/><circle cx="380" cy="30" r="9" fill="${W.ink}"/><path d="M264 126H496L508 384Q380 396 252 384Z" fill="url(#${u}g)"/><path d="M264 126H496V140H264Z" fill="#e4c6af" opacity=".7"/>${mark(okay(c.mark,cup),380,218,136,W.ink)}${soft(p.name,380,294,208,74,{anchor:"middle",max:38,middle:true})}`,"Cotton bag on a hook");
  }
};
export const day=[certificate,crate,manual,morning];
export const dayCSS=`
.hero3{background:#dcebdc;color:#0f3d33}.hero3 .pic{margin-right:-22%}.hero3 svg,.hero4 svg{overflow:visible}.hero4 .say{position:relative}.hero3 h3{font-family:Didot,'Bodoni MT','Bodoni 72',Georgia,serif;font-weight:400;font-size:clamp(22px,3.6vw,33px);margin-top:12px}.hero3 .cta{background:#0f3d33;color:#dcebdc}
.hero4{background:#ffce3a;color:#561030}.hero4 h3{font-family:Superclarendon,'Cooper Black',Rockwell,Georgia,serif;font-size:clamp(22px,3.5vw,33px);line-height:1.12}.hero4 .cta{background:#561030;color:#fff1c4;border-radius:5px}
.hero5{background:#f1f4f7;color:#1626c9}.hero5 h3{font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-weight:500;letter-spacing:-.025em;font-size:clamp(23px,3.8vw,36px);margin-top:14px}.hero5 .cta{background:#ffdf3d;color:#1626c9}
.hero6{background:#fbe3cf;color:#40203a;grid-template-columns:1fr}.hero6 h3{font-family:Optima,Candara,'Gill Sans',sans-serif;font-weight:400}.hero6 .cta{background:#40203a;color:#fff0c2;border-radius:30px}
@media(max-width:520px){.hero3 .pic{margin:-10% -30% -30% 0}.hero4 .pic{grid-row:1}}`;
