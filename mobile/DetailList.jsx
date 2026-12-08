import React from "react";
import {textValues} from "./taskAdapter.mjs";
import {cleanText} from "./cleanText.mjs";

function DetailText({text}){
  const value=text.replace(/\*{2,}|^\*\s+|\*$/g,"").replace(/。+$/,"").trim();
  if(/目录.*2[.、．]/.test(value)){
    const parts=value.split(/[；;]?\s*\d{1,2}[.、．]\s*(?!\d)/u).filter(Boolean);
    return <ol className="outline-items">
      {parts.map((part,i)=><li key={i}><span>{i+1}.</span>{part.trim()}</li>)}
    </ol>;
  }
  return <div style={{lineHeight:1.6,overflowWrap:"break-word"}}>{value}</div>;
}
export default function DetailList({items,check}){
  const normalized=textValues(items).map(text=>check?text:text.replace(/([^。！？；，：、\s])\s*\n\s*(?=所用数据|其中|上述数据)/gu,"$1。"));
  const lines=[...new Set(normalized.map(cleanText).filter(Boolean))];
  if(!lines.length)return null;
  const list=<ul className="ios-detail-list divide-y divide-gray-100">{lines.map(line=>{
    const formula=/[=＝%％]/.test(line);
    return <li key={line} className={"flex items-start gap-2 py-2 text-[15px] "+(formula?"font-medium text-blue-700":"text-gray-800")}>{check?<input type="checkbox" aria-label={line} className="mt-1 shrink-0" checked={check.has(line)} disabled={check.disabled} onChange={()=>check.toggle(line)}/>:null}<div className="min-w-0 flex-1"><DetailText text={line}/></div></li>;
  })}</ul>;
  return list;
}


