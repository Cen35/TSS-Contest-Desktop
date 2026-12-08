export function splitSources(sources,limit){
  const batches=[];
  let batch=[],size=0;
  for(const source of sources){
    let rest=source.text;
    while(rest.length){
      let cut=Math.min(rest.length,limit);
      if(rest.length>limit){
        const boundary=Math.max(rest.lastIndexOf("\n",limit-1),rest.lastIndexOf("。",limit-1));
        if(boundary>limit/2)cut=boundary+1;
      }
      if(size+cut>limit||batch.length>=200){batches.push(batch);batch=[];size=0}
      batch.push({...source,text:rest.slice(0,cut)});size+=cut;
      rest=rest.slice(cut);
    }
  }
  if(batch.length||!batches.length)batches.push(batch);
  return batches;
}

export async function chatReply(request,invoke,progress){
  const audit=/缺漏|遗漏|漏掉|查漏|补漏|漏了|逐页核对/.test(request.question);
  const queue=splitSources(request.sources,audit?2400:24000);
  const answers=[],items=new Map();
  let apply=false;
  while(queue.length){
    const sources=queue.shift();
    const applied=request.applied.filter(q=>sources.some(s=>s.text.includes(q)));
    const schedule=(request.schedule||[]).filter(i=>sources.some(s=>s.source===i.source&&s.text.includes(i.quote)));
    const part={...request,schedule,sources,applied,history:request.history.map(t=>({...t,answer:t.answer.slice(0,1800)}))};
    if(audit||queue.length||answers.length)progress("正在阅读资料，第 "+(answers.length+1)+" 批");
    const {data,error}=await invoke(part);
    if(error){
      let body;try{body=await error.context.json()}catch{}
      const size=sources.reduce((n,s)=>n+s.text.length,0);
      if(body?.code==="output_length"&&size>350){
        queue.unshift(...splitSources(sources,Math.ceil(size/2)));continue;
      }
      throw new Error(body?.message||"这条消息暂时没有收到回复，请重试。");
    }
    if(typeof data?.answer!=="string")throw new Error("未收到有效回复。");
    answers.push(data.answer);
    for(const i of data.items||[])items.set(JSON.stringify([i.source,i.page,i.category,i.topic,i.eventTime,i.quote]),i);
    apply ||= data.apply===true;
  }
  return {data:{answer:[...new Set(answers)].join("\n\n"),items:[...items.values()],apply}};
}
