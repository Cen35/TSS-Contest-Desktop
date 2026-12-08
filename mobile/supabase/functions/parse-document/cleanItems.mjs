import {fix_ocr_errors} from "./fixOcr.mjs";

// Sum matching contiguous blocks, recursively comparing the unmatched spans.
function similarity(a,b){
  const spans=[[0,a.length,0,b.length]];
  let count=0;
  while(spans.length){
    const [lo,hi,start,end]=spans.pop();
    let prev=new Map(),best=0,ai=0,bi=0;
    for(let i=lo;i<hi;i++){
      const next=new Map();
      for(let j=start;j<end;j++)if(a[i]===b[j]){
        const n=(prev.get(j-1)||0)+1;
        next.set(j,n);
        if(n>best){best=n;ai=i-n+1;bi=j-n+1}
      }
      prev=next;
    }
    if(best){
      count+=best;
      if(ai>lo&&bi>start)spans.push([lo,ai,start,bi]);
      if(ai+best<hi&&bi+best<end)spans.push([ai+best,hi,bi+best,end]);
    }
  }
  return 2*count/(a.length+b.length);
}

export function cleanItems(items){
  const buckets=new Map(),out=[];
  for(let item of items){
    const text=fix_ocr_errors(item.quote).trim();
    if(text.length<3)continue;
    if(item.category==="注意事项"&&/命名|格式|字数|题量/.test(text))item={...item,category:"任务要求",kind:"requirement",phase:"材料提交",target:item.target||"作品提交"};
    if(item.category==="注意事项"||item.kind==="requirement"){
      const key=JSON.stringify([item.category,item.target,item.topic,item.phase,item.source,item.page,text.match(/\d+(?:\.\d+)?/g)]);
      const seen=buckets.get(key)||[];
      if(seen.some(s=>s===text||(Math.max(s.length,text.length)<1200&&2*Math.min(s.length,text.length)/(s.length+text.length)>.8&&similarity(s,text)>.8)))continue;
      seen.push(text);buckets.set(key,seen);
    }
    out.push(item);
  }
  return out;
}

export function timeline(text,title){
  const matches=[...text.matchAll(/\d{4}年\d{1,2}月(?:\d{1,2}(?:日|号)?)?(?:\s*[-—至~～]\s*(?:\d{4}年)?(?:\d{1,2}月)?\d{1,2}(?:日|号)?(?!\d))?/gu)];
  if(!matches.length)return [{title,time:text}];
  return matches.map((m,i)=>{
    const before=text.slice(i?matches[i-1].index+matches[i-1][0].length:0,m.index);
    const label=before.match(/(报名|省资格赛|省赛|中国总决赛|全球总决赛|实验|理论|截止)[：:\s]*$/u)?.[1];
    return {title:label||title,time:m[0]};
  });
}
