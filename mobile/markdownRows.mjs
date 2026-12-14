export function markdownRows(text){
  let stage="",section="";
  const items=[];
  for(const raw of text.split(/\r?\n/)){
    const quote=raw.trim().replace(/^[-*+]\s+/,"");
    if(!quote||/^[|: -]+$/.test(quote))continue;
    if(/^#{1,6}\s/.test(quote)){
      const title=quote.replace(/^#+\s*/,"");
      if(/^(评分|计分|加分|注意|任务|赛程)/.test(title))section=title;
      else {stage=title;section=""}
      continue;
    }
    if(/^(加分政策|注意事项|注意|评分细则|任务要求)[：:]?$/.test(quote)){section=quote;continue}
    const formula=/(?:成绩|总分|得分|评分|分数).*(?:[=＝]|[%％])/.test(quote);
    const category=formula?"计分点":/不得|禁止|否则|无法加分|注意|须与/.test(quote+section)?"注意事项":
      /加分|计分|评分|成绩|分值|扣分|占比|权重|满分|占.{0,8}\d+[%％]/.test(quote+section)?"计分点":
      /提交|报名|上传|完成|考试|实验|理论|答辩|任务/.test(quote+section)?"任务要求":"赛事概况";
    const topic=[stage,section|| (formula?"成绩公式":category)].filter(Boolean).join(" · ");
    items.push({category,topic,quote,page:1,phase:stage,...(category==="计分点"?{scoring:[{scope:stage,title:formula?"成绩公式":section||"评分说明",detail:quote}]}:{})});
  }
  return items;
}
export function supplement(items,text){
  const key=s=>s.normalize("NFKC").replace(/\s/g,"").replace(/[xX*]/g,"×");
  for(const row of markdownRows(text)){
    if(row.scoring?.[0].title!=="成绩公式")continue;
    const i=items.findIndex(x=>key(x.quote)===key(row.quote));
    if(i<0)items.push(row);
    else if(items[i].category!=="计分点")items[i]=row;
  }
}
