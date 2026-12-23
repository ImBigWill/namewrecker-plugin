import {styles,styleOf,escape,poster,hero,object,heroCSS} from "./art.js";
export function book(file,concepts,index){
  const p=file.posters[index],c=concepts[index],k=styleOf(c,index),s=styles[k];
  const e=escape;
  const item=(label,text)=>'<section><small>'+label+'</small><p>'+e(text)+'</p></section>';
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline'"><title>${e(p.name)} · Brand book</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#ddd;color:#141414;font:18px/1.4 Arial,sans-serif;overflow-wrap:anywhere}
article{background:#fffdf7;max-width:850px;margin:18px auto;padding:7%;position:relative}
h2{margin:20px 0;line-height:1.02;letter-spacing:-.04em;font-size:42px}small{font:700 13px monospace;text-transform:uppercase;letter-spacing:.08em}
section{border-top:1px solid;padding:12px 0}p{margin:5px 0 14px}:not(svg)>svg{display:block;width:100%;height:auto}
.cover{background:${s.paper};color:${s.ink};display:flex;flex-direction:column;justify-content:space-between;gap:24px}.cover svg{max-width:560px;margin:auto}
.mock{margin:24px 0}${heroCSS}
.swatches{display:flex;gap:10px;margin:28px 0;flex-wrap:wrap}.swatches div{flex:1;min-width:85px;border-top:64px solid;font:14px monospace;padding-top:8px}
@page{size:A4;margin:0}@media print{body{background:white;font-size:12pt;print-color-adjust:exact;-webkit-print-color-adjust:exact}article{padding:17mm;margin:0;min-height:296mm;break-before:page}article:first-child{break-before:auto}section,.mock{break-inside:avoid}.mock{margin:12px 0}.hero .say{padding:14px 24px}.hero h3{font-size:24px}.hero1 h3{font-size:19px;margin-top:4px}}
</style>
<article class="cover"><small>01 / Brand direction · ${s.label}</small>${poster(k,p,c)}<small>Namewrecker / Working concept</small></article>
<article><small>02 / Strategy</small><h2>Why this direction</h2>${item("Positioning",c.positioning)}${item("The case for it",c.reason)}${item("What could sink it",c.risk)}${item("What to test",c.test)}<small>Working hypotheses · No availability or legal checks implied</small></article>
<article><small>03 / Visual system</small><h2>Make it recognizable</h2><div class="swatches">${[s.paper,s.ink,s.accent].map((v,i)=>'<div style="border-color:'+v+'">'+["Background","Text","Accent"][i]+'<br>'+v+'</div>').join("")}</div>${item("Typography",s.type+". System sans for text. "+s.layout)}${item("Graphic motif",s.shape+". Treat the cover art as a sketch. Test it at 24 pixels before commissioning final art.")}${item("Art direction",c.art)}${item("Development","Pair the text color with the background. Use "+s.onAccent+" for text on the accent. Keep the name readable without the graphic.")}</article>
<article><small>04 / In the world</small><h2>See it working</h2><div class="mock">${hero(k,p,c)}${object(k,p,c)}</div><small>Concept art · Sample layouts</small></article>
<article><small>05 / Launch copy</small><h2>Put it to work</h2>${item("Homepage headline",p.line)}${item("Homepage text",c.subhead)}${item("Button",c.cta)}${item("Voice",c.voice)}${item("Say it out loud",c.intro)}${item("First campaign",c.campaign)}${item("Before launch","Verify claims and rights. Run the test on page two before buying media or changing signs.")}</article></html>`;
}
