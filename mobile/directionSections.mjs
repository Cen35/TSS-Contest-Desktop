export function directionSections(doc){
  const pages=(doc.pages||[]).map(p=>({...p,text:p.text.normalize("NFKC").replace(/[\u200b\ufeff*]/g,"").replace(/(?<=[\p{Script=Han}])[ \t]+(?=[\p{Script=Han}])/gu,"")}));
  const source=pages.map(p=>p.text).join("\n");
  if(!/参赛方向|选题方向|参赛赛道|\d{1,2}\s*[\p{Script=Han}]{2,8}(?:金融|服务)/u.test(source))return [];
  const overview=source.match(/涵盖([^。\n]+?)重点领域[，,]增设([^。\n]+?)等全新方向/);
  const names=overview?overview.slice(1).flatMap(s=>s.split("、").map(t=>t.trim())):[];
  const rows=[];
  let topic="";
  for(const page of pages){
    let content=page.text;
    content=content.replace(/(?:#{1,6}\s*)?(\d{1,2})[.、\s]*(?:#{1,6}\s*)?([\p{Script=Han}]{2,10}?(?:金融服务|金融|服务|赛道|方向))(?=[\s“「"：:]|$)/gu,(_,n,title)=>"\n"+n+" "+title+"\n");
    for(const name of names){
      if(!/^[\p{L}\s]+$/u.test(name))continue;
      content=content.replace(new RegExp("(?:#{1,6}\\s*)?(\\d{1,2})[.．、\\s]*"+name,"gu"),(_,number)=>"\n"+number+" "+name+"\n");
    }
    content=content.replace(/(本次(?:竞赛|大赛|比赛)(?:需要|要求|须)|[一二三四五六七八九十]+、(?:参赛方式|报名方式|作品提交))/g,"\n$1");
    for(const raw of content.split(/\r?\n/)){
      const line=raw.replace(/^\s*#{1,6}\s*/,"").trim();
      if(!line||/^原件第\s*\d+\s*页$/.test(line))continue;
      const heading=line.match(/^(\d{1,2})[.．、\s]+([^。！？：:]{2,25})$/);
      if(heading&&(names.includes(heading[2])||source.includes(heading[2])&&/(金融|服务|赛道|方向)$/.test(heading[2]))){
        topic=heading[2];
        continue;
      }else if(/^(?:本次(?:竞赛|大赛|比赛)(?:需要|要求|须))|^[一二三四五六七八九十]+、|^\d+[.、]/.test(line))topic="";
      if(topic)rows.push({category:"参赛方向",topic,quote:line,page:page.page});
    }
  }
  for(const name of names){
    if(name&&!rows.some(r=>r.topic===name))rows.push({category:"参赛方向",topic:name,quote:name,page:pages.find(p=>p.text.includes(name))?.page});
  }
  return rows;
}
