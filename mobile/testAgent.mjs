import assert from "node:assert/strict";
import {agent,segments} from "./contestAgent.mjs";
const a="团队总成绩=实验成绩×40%+理论成绩×60%",b="团队总成绩=实验成绩×60%+理论成绩×40%";
const row=quote=>({quote,category:"任务要求",source:"test",page:1});
const run=(text,list=[],review=async()=>({items:[]}))=>agent({name:"test",pages:[{text,page:1}],progress(){},first:async()=>({items:list.map(row)}),review});
let doc=await run("### 省资格赛\n"+a+"\n### 省赛\n"+b);
assert.equal(doc.items.length,2);
assert.equal(doc.issues.length,0);
assert.equal(doc.items[1].scoring[0].scope,"省赛");
assert.ok((await run(a+"\n"+b)).issues.length);
assert.equal((await run(a,[a,a])).items.length,1);
assert.ok((await run(a,["伪造引文"])).issues.length);
assert.ok((await run(a,[],async()=>{throw Error("离线")})).issues.length);
assert.ok((await run(a+"\n明天截止")).issues.length);
assert.equal((await run("不得署名",["不得署名"])).items[0].category,"注意事项");
assert.equal((await run("理论60分钟",["理论60分钟"])).items[0].category,"赛事概况");
assert.equal((await run("报名",[],async()=>({items:[row("报名")]}))).issues.length,0);
assert.equal(segments([{text:"文".repeat(8000)}]).length,3);
console.log("12 passed")
