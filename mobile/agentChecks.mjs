const norm=s=>String(s||"").normalize("NFKC").replace(/\s/g,"").replace(/[xX*]/g,"×");
const stagePattern=/省资格赛|省级决赛|省赛|校赛|初赛|复赛|全国总决赛|中国总决赛|全球总决赛|决赛|资格赛/;
export const isFormula=q=>/成绩|总分|得分|权重|占比|评分/.test(q)&&/[=＝%％]/.test(q);
const bonus=q=>/加分|加\s*\d+\s*分|扣分|减\s*\d+\s*分|上限/.test(q);
export function classify(q,initial){
 if(/不得|禁止|否则|无法加分|取消资格|必须一致|匿名/.test(q))return "注意事项";
 if(isFormula(q)||bonus(q))return "计分点";
 if(/报名|提交|上传|缴费|答辩/.test(q)&&/截止|截至|\d+月\d+日/.test(q))return "赛程节点";
 if(/提交|上传|缴费|报名/.test(q))return initial||"任务要求";
 if(/\d+\s*(分钟|道|题)|考试时长|题型/.test(q))return "赛事概况";
 return initial
}
export function scopeAt(text,start,offset){
 let scope=start;
 for(const line of text.slice(0,offset).split("\n")){
  const heading=line.match(/^\s*#{1,6}\s+(.+)/)?.[1]?.trim();
  const label=heading||line.trim();
  if(label.length<45&&stagePattern.test(label)&&!/[=＝%％。]/.test(label))scope=label;
  else if(heading&&!stagePattern.test(scope)&&!/^原件第/.test(heading))scope=heading
 }
 return scope
}
function facts(r){
 const q=norm(r.quote),stage=(q.match(stagePattern)||String(r.phase||r.scoring?.[0]?.scope||r.topic).match(stagePattern)||[])[0]||"";
 const tokens=q.match(/\d+(?:\.\d+)?%?/g);
 if(!tokens)return [];
 const keys=[q.replace(/\d+(?:\.\d+)?/g,"#")];
 const date=q.match(/(?:\d{4}年)?\d{1,2}月\d{1,2}日(?:\d{1,2}[:时]\d{0,2})?/);
 const action=q.match(/报名|提交|上传|缴费/);
 if(date&&action&&/截止|截至|日前|前提交/.test(q))keys.push("截止"+action[0]);
 if(isFormula(q)&&/实验/.test(q)&&/理论/.test(q)){
   keys.push("实验理论权重");
   if(q.indexOf("理论")<q.indexOf("实验"))tokens.reverse();
 }
 return keys.map(key=>({key,stage,value:tokens.join("/"),q:r.quote}))
}
export function compare(doc,prior,sourceId){
 const groups=new Map(),issues=new Set(doc.issues);
 function record(r,source,current){
  for(const f of facts(r)){
   const seen=groups.get(f.key)||[];
   if(current)for(const old of seen){
    if(f.stage&&old.stage&&old.stage!==f.stage)continue;
    if(f.value!==old.value)issues.add("数值可能冲突 · "+(f.stage||"赛段待核对")+" · "+old.source+"「"+old.q.slice(0,96)+"」与本次「"+f.q.slice(0,96)+"」")
   }
   seen.push({...f,source});groups.set(f.key,seen)
  }
 }
 for(const d of prior){
  for(const r of d.items||[])record(r,d.source||"已应用资料",false);
  if(d.sourceId===sourceId&&d.items?.some(r=>!doc.items.some(i=>i.category===r.category&&norm(i.quote)===norm(r.quote))))issues.add("这次解析将替换同一文件的旧内容，有旧条目未匹配，请核对后再应用。")
 }
 for(const r of doc.items)record(r,"本文件",true);
 doc.issues=[...issues]
}
