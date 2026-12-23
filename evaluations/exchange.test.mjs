import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {exchange,workshop} from "../website/stage/exchange.js";
const example=JSON.parse(readFileSync(new URL("../skill/references/workshop.md",import.meta.url),"utf8").split("```json")[1].split("```")[0]);
test("plugin example round trips without private data",()=>{
 const session=workshop(example);
 session.worlds.variants[1].tests.push(["private"]);
 session.worlds.variants[1].objection="hidden";
 assert.deepEqual(exchange(session),example);
});
test("reject invalid input and changes to locked names",()=>{
 for(const change of [{pick:4},{version:2},{mode:"keep",name:"Fixed"},{posters:[]},{answers:["short"]}])
   assert.throws(()=>workshop({...example,...change}));
 const locked={...example,mode:"keep",name:"Fixed",posters:example.posters.map(p=>({...p,name:"Fixed"}))};
 assert.deepEqual(exchange(workshop(locked)),locked);
});
