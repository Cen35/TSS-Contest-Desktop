export function registrationDates(all){
  const dates=new Map();
  for(const rule of all){
    if(rule.category!=="赛程节点")continue;
    const label=(rule.topic||"")+" "+rule.quote;
    if(!/报名/.test(label))continue;
    const text=(rule.eventTime||rule.quote).replace(/\s/g,"");
    const matches=[...text.matchAll(/(20\d\d)[年./-](\d{1,2})[月./-](\d{1,2})日?(?:[至到~～—–-]+(?:(20\d\d)[年./-])?(?:(\d{1,2})[月./-])?(\d{1,2})日?)?/g)];
    const date=matches.find(m=>/报名[^。；\d]{0,10}$/.test(text.slice(0,m.index))) || (matches.length===1?matches[0]:null);
    if(!date)continue;
    const [,y,m,d,year,month,day]=date;
    if(!day&&!/截止|截至|以前|日前|结束/.test(label)&&/开始|启动|开放/.test(label))continue;
    const end=Date.UTC(+(year||y),+(month||m)-1,+(day||d));
    if(new Date(end).getUTCDate()!==+(day||d))continue;
    const stage=label.match(/校内选拔赛|校赛|省资格赛|省赛|区域赛|总决赛|初赛|复赛/)?.[0]||"";
    dates.set(stage+end,{rule,stage,end});
  }
  return [...dates.values()].sort((a,b)=>a.end-b.end);
}
