import {extractSubmission,riskPattern} from "./submissionRules.mjs";
import {cleanText} from "./cleanText.mjs";

export function sourceLabel(raw){
  let value=String(raw||"").trim();
  const page=value.match(/(?:第\s*(\d+)\s*页|\bP\s*(\d+))\s*$/i);
  const suffix=page?" P"+(page[1]||page[2]):"";
  if(page)value=value.slice(0,page.index);
  const name=value.replace(/[《》【】]/g,"").split(/[\\/]/).pop().replace(/^依据\s*[:：·]?\s*/,"").replace(/\.(?:pdf|md|docx?|txt)\b/gi,"").replace(/[\s·；:：-]+$/,"").trim();
  const chars=Array.from(name);
  return suffix.trim()||(chars.length>20?chars.slice(0,20).join("")+"…":name);
}

export function noticeRows(items,tasks=[]){
  const rows=new Map();
  const normalize=s=>s.replace(/[\s。，；：！？]/gu,"");
  const taskText=new Set(tasks.map(r=>normalize(cleanText(r.quote))));
  for(const item of items){
    if(/报名/.test([item.topic,item.quote,item.summary].join(" ")))continue;
    const split=extractSubmission({...item,category:"注意事项"});
    for(const part of (split?split.remaining.join("；"):item.summary||item.quote||"").split(/[；。\n]+/u)){
      const text=cleanText(part).replace(/^(?:注意事项|注意|提醒)\s*[:：]\s*/,"");
      const key=normalize(text);
      if(!riskPattern.test(text)||taskText.has(key)||/^(?:本次)?(?:比赛|竞赛|大赛|作品)?由?专家组.*(?:评定|评审|评选)$/.test(text))continue;
      if(!rows.has(key))rows.set(key,{text,refs:new Set()});
      for(const ref of item.refs||[])rows.get(key).refs.add(sourceLabel(ref));
    }
  }
  return [...rows.values()];
}
