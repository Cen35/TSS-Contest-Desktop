import OverviewList from "./OverviewList.jsx";
import React,{useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {Pencil,Trash2} from "lucide-react";
import {draftTab,fixOcrErrors,tabs} from "./draftText.mjs";
import {scheduleNodes} from "./scheduleReview.mjs";

export function Timeline({items}){
  const nodes=scheduleNodes(items.map(r=>({...r,quote:fixOcrErrors(r.quote)})))
    .filter(r=>/\d/.test(r.time)&&!/赛制|规划如下/.test(r.time));
  const seen=new Set();
  return <ol className="ios-timeline">{nodes.map(r=>{
    const key=r.title+" "+r.time;
    if(seen.has(key))return null;
    seen.add(key);
    const date=r.time.replace(/(\d)年/g,"$1.").replace(/月(?=\d)/g,".").replace(/日/g,"");
    return <li key={key}><time className="text-xs text-gray-500">{date}</time><div className="text-[15px] text-gray-800">{fixOcrErrors(r.title)}</div></li>;
  })}</ol>;
}

const perPage=4;
const labels={topic:"主题",quote:"完整正文",scope:"适用范围",title:"名称",detail:"公式或说明",cert:"证书",points:"加分",limit:"上限",conditions:"条件",type:"赛项",format:"形式",questions:"题型",count:"题量",duration:"时长",total:"总分",team:"组队",requirements:"要求",tips:"提醒",formula:"公式"};
function fields(row){
  const output=[];
  function visit(value,path,label){
    if(typeof value==="string")output.push({path,label,value:fixOcrErrors(value)});
    else if(value&&typeof value==="object"){
      for(const [key,child] of Object.entries(value))visit(child,[...path,key],labels[key]||label);
    }
  }
  for(const key of ["topic","quote","formula","requirements","tips","scoring","exam_info","bonus_policy"])visit(row[key],[key],labels[key]||"说明");
  return output;
}

function Editor({row,busy,onSave,onClose}){
  const dialog=useRef(null);
  const [entries,setEntries]=useState(()=>fields(row));
  const [failed,setFailed]=useState(false);
  useEffect(()=>{dialog.current.showModal()},[]);
  async function submit(e){
    e.preventDefault();
    if(busy)return;
    const next=JSON.parse(JSON.stringify(row));
    for(const {path,value} of entries){
      const parent=path.slice(0,-1).reduce((obj,key)=>obj[key],next);
      parent[path.at(-1)]=fixOcrErrors(value).trim();
    }
    if(next.quote!==row.quote){next.originalQuote=row.originalQuote||row.quote;next.summary=next.quote}
    if(await onSave(next))onClose();else setFailed(true);
  }
  return createPortal(<dialog ref={dialog} className="draft-sheet bg-white" onCancel={e=>{e.preventDefault();if(!busy)onClose()}} aria-label="编辑草稿">
    <form className="w-full max-w-none font-sans" onSubmit={submit}><header><b>编辑草稿</b></header>
    <div className="draft-fields w-full max-w-none p-4">{row.category==="赛事概况"&&<OverviewList value={entries.find(f=>f.path[0]==="quote")?.value}/>}{entries.map(({path,label,value},i)=><label key={JSON.stringify(path)}>{label}<textarea className="w-full max-w-none rounded-xl border-0 bg-gray-50" rows={path[0]==="quote"?8:2} value={value} onChange={e=>setEntries(entries.map((f,j)=>i===j?{...f,value:e.target.value}:f))}/></label>)}{failed&&<p role="alert">保存失败，修改仍在这里，可以重试。</p>}</div><footer className="review-actions"><div><button type="button" disabled={busy} onClick={onClose}>取消</button><button disabled={busy||entries.some(e=>e.path[0]==="quote"&&!e.value.trim())}>{busy?"保存中":"保存"}</button></div></footer></form></dialog>,document.body);
}

export default function DraftEditor({items,busy,save}){
  const [tab,setTab]=useState(()=>Math.max(0,tabs.findIndex((_,n)=>items.some(r=>draftTab(r.category)===n))));
  const [page,setPage]=useState(0),[editing,setEditing]=useState(null);
  const groups=tabs.map((_,n)=>items.map((row,index)=>({row,index})).filter(({row})=>draftTab(row.category)===n));
  const rows=groups[tab],pages=Math.ceil(rows.length/perPage),current=Math.max(0,Math.min(page,pages-1));
  return <div className="ios-draft">
    <div className="draft-tabs" role="group" aria-label="草稿分类">{tabs.map((name,i)=><button type="button" key={name} aria-pressed={tab===i} onClick={()=>{setTab(i);setPage(0)}}>{name}<small>{groups[i].length}</small></button>)}</div>
    <ul className="review-card mx-4 rounded-3xl bg-white divide-y divide-gray-100">{rows.slice(current*perPage,(current+1)*perPage).map(({row,index})=><li key={index} className="flex items-start gap-2 py-3">
      <button type="button" className="draft-preview" onClick={()=>setEditing(index)}><small>{fixOcrErrors(row.topic)||fixOcrErrors(row.category)}</small><span className="line-clamp-3">{fixOcrErrors(row.quote)||fields(row).map(f=>f.value).join(" · ")}</span></button>
      <span className="ios-tools"><button type="button" disabled={busy} aria-label="编辑条目" onClick={()=>setEditing(index)}><Pencil size={16}/></button><button type="button" disabled={busy} aria-label="删除条目" onClick={()=>save(items.filter((_,i)=>i!==index))}><Trash2 size={16}/></button></span>
    </li>)}</ul>
    {!rows.length&&<p className="py-3 text-sm text-gray-500">本类暂无草稿</p>}
    {pages>1&&<div className="draft-pager"><button disabled={!current} onClick={()=>setPage(current-1)}>上一页</button><small>{current+1} / {pages}</small><button disabled={current+1>=pages} onClick={()=>setPage(current+1)}>下一页</button></div>}
    {editing!==null&&items[editing]&&<Editor row={items[editing]} busy={busy} onClose={()=>setEditing(null)} onSave={next=>save(items.map((r,i)=>i===editing?next:r))}/>}
  </div>;
}
