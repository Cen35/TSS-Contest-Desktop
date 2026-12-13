import React,{useState} from "react";
import {ChevronRight} from "lucide-react";
import Readable from "./Readable.jsx";
export function Entry({title,children}) {
  return <details className="entry"><summary>{title}<ChevronRight size={16}/></summary><div className="bodytext">{React.Children.map(children, child => typeof child === "string" ? <Readable text={child}/> : React.isValidElement(child) && typeof child.props.children === "string" ? <Readable text={child.props.children}/> : child)}</div></details>
}
export function NoticePage({topics,alerts}){
 const [category,setCategory]=useState(0);
 const [title,rows]=topics[category]||topics[0]||["注意事项",[]];
 return <div className="notice-page wide">
 {alerts&&<div className="notice-alerts">{alerts}</div>}
 <div className="notice-reader"><div className="notice-index" role="group" aria-label="注意事项分类">{topics.map(([name,items],i)=><button key={name} aria-pressed={category===i} onClick={()=>setCategory(i)}>{name}<small>{items.length}</small></button>)}</div>
 <article key={title} className="notice-body"><h2>{title}</h2>{!rows.length&&<p>暂无注意事项。</p>}{rows.map(r=>r.item===r.rule?<div className="notice-line" key={r.item}><Readable text={r.rule}/>{r.source&&<small>依据 · {r.source}</small>}</div>:<Entry key={r.item} title={r.item.replace(/^(抖音短视频计分|免费算力) › /,"").replace("（无需打钩）","")}>{r.rule}{r.source&&<small className="block text-slate-500">依据：{r.source}</small>}</Entry>)}</article></div></div>;

}
