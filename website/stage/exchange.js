// Only the creative brief and poster copy cross the boundary. Exclude observations.
export function exchange({mode,name,answers,worlds,detail=""}){
  return {format:"namewrecker-workshop",version:1,mode,name,answers,detail,
    pick:worlds.index+1,posters:worlds.variants.map(v=>({name:mode==="keep"?name:v.name,line:v.line}))};
}

export function workshop(raw){
  const {format,version,mode,name,answers,posters,pick,detail=""}=raw;
  function check(ok){if(!ok)throw Error("Invalid workshop")}
  function string(s,max,optional=false){
    check(typeof s==="string" && s.length<=max && (optional||s.trim()));
  }
  check(format==="namewrecker-workshop" && version===1 && ["fresh","keep","challenge"].includes(mode));
  string(name,80,mode==="fresh");
  check(mode!=="fresh"||name==="");
  string(detail,120,true);
  check(Array.isArray(answers)&&answers.length===6);
  answers.forEach((a,i)=>string(a,i===5?60:600,i===1));
  check(Array.isArray(posters)&&posters.length===3&&[1,2,3].includes(pick));
  const variants=posters.map(p=>{
    string(p.line,120);
    if(mode==="keep")check(p.name===name);
    else string(p.name,60);
    return {name:mode==="keep"?"":p.name,line:p.line,objection:"",revision:"",tests:[]};
  });
  return {mode,name,answers,detail,step:6,worlds:{index:pick-1,stage:0,variants}};
}
