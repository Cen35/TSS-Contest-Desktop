import React,{useState} from "react";
export function measures(text){
 return Array.from(text.matchAll(/[①-⑩]([^①-⑩；。]+)/g),m=>m[1].trim());
}
export function rating(count,total){return count===total?"A":count>=total/2?"B":"C"}
export function ScoreTracker({name,text}){
 const items=measures(text), key="sc17.score."+name;
 const [checked,set]=useState(()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}});
 const count=items.filter(item=>checked[item]).length;
 function toggle(item){const next={...checked,[item]:!checked[item]};set(next);try{localStorage.setItem(key,JSON.stringify(next))}catch{}}
 return <section className="score-track"><h2>{name}</h2><div aria-live="polite"><strong>当前评级：{rating(count,items.length)} 等级</strong><p>已完成 {count} / {items.length} 项 · {count===items.length?"已达到 A 等级":`再完成 ${items.length-count} 项冲击 A`}</p></div><small>按观测点自评，最终得分由评委评定。</small><div>{items.map((item,i)=><button key={item} aria-pressed={!!checked[item]} onClick={()=>toggle(item)}><span>{checked[item]?"✓":i+1}</span>{item}</button>)}</div></section>
}
