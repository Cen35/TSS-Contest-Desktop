export function textValues(input){
  const values=[], stack=[input];
  while(stack.length){
    const value=stack.pop();
    if(value==null)continue;
    if(typeof value==="object"){
      const children=Array.isArray(value)?value:Object.values(value);
      for(let i=children.length-1;i>=0;i--)stack.push(children[i]);
    }else if(String(value).trim())values.push(String(value).trim());
  }
  return values;
}
const text=value=>textValues(value).join(" ");
export function normalizeDocument(input){
  const doc=input||{};
  const raw=doc.items??doc.tasks??[];
  const items=(Array.isArray(raw)?raw:[raw]).filter(x=>x!=null).map(value=>{
    const r=typeof value==="object"?value:{quote:value};
    const quote=text(r.quote)||text(r.description)||text(r.title)||text(r.formula)||text(r.requirements)||text(r);
    return {...r,category:text(r.category)||"任务要求",quote,topic:text(r.topic)||text(r.title),phase:text(r.phase)||"核心任务",source:text(r.source),target:text(r.target),summary:text(r.summary),links:textValues(r.links).filter(url=>/^https?:\/\//i.test(url)),parentTopic:text(r.parentTopic),heading:text(r.heading),page:Number(text(r.page))||null,requirements:textValues(r.requirements),tips:textValues(r.tips),formula:text(r.formula)};
  }).filter(r=>r.quote);
  const pages=Array.isArray(doc.pages)?doc.pages.filter(Boolean).map(p=>({...p,text:text(p.text)})):[];
  return {...doc,source:text(doc.source),sourceId:text(doc.sourceId),items,pages};
}
