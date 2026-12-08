import {timeline} from "./supabase/functions/parse-document/cleanItems.mjs";

export function reviewSources(docs){
  return docs.flatMap(doc=>{
    const pages=(doc.pages||[]).filter(p=>p.text).map(p=>({...p,source:p.source||doc.source}));
    const quotes=doc.items.map(i=>({text:i.originalQuote||i.quote,page:i.page??null,source:i.source||doc.source}));
    return [...pages,...quotes.filter(q=>!pages.some(p=>p.source===q.source&&p.page===q.page&&p.text.includes(q.text)))];
  });
}

// Prefer a verified, date-specific chat edit over the fallback for the same source/date.
export function scheduleNodes(items){
  const candidates=items.flatMap(r=>{
    const nodes=timeline(r.quote,r.topic||"赛程节点").filter(n=>/\d{4}年/.test(n.time)&&!(/赛制|规划如下/.test(n.time)));
    return nodes.filter(n=>!r.eventTime||n.time===r.eventTime).map(n=>({...n,
      title:r.reviewed&&(nodes.length===1||r.eventTime)&&r.topic?r.topic:n.title,
      edited:!!(r.reviewed&&(nodes.length===1||r.eventTime)),replaces:r.replacesTopic,source:r.source||"",page:r.page,group:r.topic||"",
      generic:nodes.length>1&&n.title===r.topic}));
  });
  const seen=new Set();
  return candidates.filter((n,i)=>{
    const same=c=>c.source===n.source&&c.page===n.page&&c.time===n.time;
    if(candidates.slice(i+1).some(c=>c.edited&&same(c)&&c.replaces&&(c.replaces===n.title||c.replaces===n.group)))return false;
    if(!n.edited&&candidates.some(c=>c.edited&&same(c)&&(n.generic||c.title.includes(n.title.replace(/(?:比赛)?时间$/,"")))))return false;
    if(n.generic&&candidates.some(c=>!c.generic&&same(c)))return false;
    const key=JSON.stringify([n.time,n.title]);
    if(seen.has(key))return false;
    seen.add(key);return true;
  }).sort((a,b)=>{
    const rank=n=>{const [y,m,d]=n.time.match(/\d+/g);return Number(y)*10000+Number(m)*100+Number(/^\d{4}年\d+月\d/.test(n.time)?d:0)};
    return rank(a)-rank(b);
  });
}
