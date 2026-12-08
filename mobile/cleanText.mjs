export function cleanText(text){
  if(typeof text !== "string") return "";
  const prefix=/^(?:(?:[一二三四五六七八九十百〇零]+[、．.]|[（(][一二三四五六七八九十百\d]+[）)]|[①-⑳]|【\s*\d+\s*】|\d+[.．、](?!\d)|[-•·*](?!\d))\s*)+/u;
  return text.split(/\r?\n/u).map(line=>line.trim().replace(prefix,"")).join(" ").replace(/\s+/gu," ").trim();
}

export function encyclopediaGroups(groups){
  const result=new Map();
  for(const [rawLabel,entries] of groups){
    const label=cleanText(rawLabel);
    if(!result.has(label))result.set(label,[]);
    const rows=result.get(label);
    for(const entry of entries){
      let quote=cleanText(entry.quote);
      if(label && quote.startsWith(label) && /^[\s:：]/u.test(quote.slice(label.length))){
        quote=cleanText(quote.slice(label.length).replace(/^[\s:：]+/u,""));
      }
      if(!quote)continue;
      const key=quote.replace(/\s+/gu,"").replace(/[。；;]+$/u,"");
      if(!key)continue;
      const contains=(a,b)=>a===b||(b.length>=4 && a.includes(b));
      const longer=rows.find(r=>contains(r.matchKey,key));
      if(longer){
        for(const ref of entry.refs||[])longer.refs.add(ref);
        continue;
      }
      const refs=new Set(entry.refs);
      const shorter=rows.filter(r=>contains(key,r.matchKey));
      const position=shorter.length?rows.indexOf(shorter[0]):rows.length;
      for(const r of shorter){
        for(const ref of r.refs)refs.add(ref);
        rows.splice(rows.indexOf(r),1);
      }
      rows.splice(position,0,{...entry,quote,topic:cleanText(entry.topic),matchKey:key,refs});
    }
  }
  return [...result].filter(([,rows])=>rows.length);
}
