import DetailList from "./DetailList.jsx";
import React from "react";
import {ArrowUpRight,Lightbulb,Paperclip} from "lucide-react";

function linkTitle(url){
 const u=new URL(url);
 if(u.hostname==="doc.weixin.qq.com")return "点击访问企微入口";
 if(u.hostname.includes("3chuang.net"))return u.hash.includes("55")?"查看报名通知":u.hash.includes("54")?"查看竞赛规则":u.hash.includes("53")?"查看实施方案":"前往三创赛官网";
 if(u.hostname.includes("51xinlong"))return "进入新龙网竞赛专区";
 return "打开官方入口 · "+u.hostname;
}
function organize(row){
 const links=new Set(),sources=new Set(),tips=new Set(),blocks=[];
 for(const [label,raw] of [["操作说明",row.detail],["办理提醒",row.note]]){
  if(!raw)continue;
  const clean=raw.replace(/https?:\/\/[^\s，。；、）】<>“”]+/g,url=>{links.add(url);return ""})
   .replace(/【依据[｜|]([^】]+)】/g,(_,source)=>{sources.add(source);return ""})
   .replace(/依据[：:]([^。\n]+)/g,(_,source)=>{sources.add(source);return ""})
   .replace(/“([^”]+)”/g,(whole,q)=>{if(q.length<7)return whole;tips.add(q);return ""});
  for(const part of clean.split(/(?=【)/)){
   const heading=part.match(/^【([^】]+)】/);
   const lines=part.slice(heading?.[0].length||0).split(/(?<=[。；])|(?=[①-⑩])/).map(x=>x.trim()).filter(x=>/[\p{L}\d]/u.test(x)&&!/(入口|链接为|入口为|二维码)[：:]\s*[。；]?$/.test(x));
   if(lines.length)blocks.push({label:heading?.[1]||label,lines});
  }
 }
 return {links:[...links],sources:[...sources],tips:[...tips],blocks};
}
export default function ExecutionDetail({row,children,done,toggle}){
 if(row.material && row.sub_tasks.length){
   const key=id=>"report-check:"+id;
   const checks=row.sub_tasks;
   const count=checks.filter(item=>done[key(item.id)]).length;
   return <article className="execution"><small className="text-slate-500">{row.group}</small><h2>{row.title}</h2>
   <p className="mb-4 text-sm text-slate-600">{row.desc}</p><div className="flex justify-between border-b pb-2"><b>报告书核对清单</b><span aria-live="polite">{count} / {checks.length}</span></div>
   {checks.map(({id,text,source},index)=><label className="material flex-wrap" key={id}>
     <input type="checkbox" checked={!!done[key(id)]} onChange={()=>toggle(key(id))}/>
     <span className="min-w-0 flex-1">{String.fromCodePoint(0x2460+index)} {text}</span>
     <small className="text-right text-slate-500">出处：{source}</small>
   </label>)}</article>
 }
 if(row.material)return <article className="execution">
 <small className="text-slate-500">{row.group}</small><h2>{row.title}</h2>
 <p className="mt-2 text-base leading-7 text-slate-700">{row.desc} {row.url&&<a className="text-blue-700 underline" href={row.url} target="_blank" rel="noreferrer">前往三创赛官网 ↗</a>}</p>{row.actions?.length>0&&<><h3>具体动作</h3><DetailList items={row.actions}/></>}
 {row.tips.length>0&&<div className="my-5 rounded-xl bg-amber-50 p-4"><b className="flex items-center gap-2 text-sm text-amber-900"><Lightbulb size={16}/>避坑指南</b>
 <DetailList items={row.tips}/></div>}
 <label className="material"><input type="checkbox" checked={row.checked} onChange={()=>toggle(row.id)}/><span>标记为已完成</span></label>
 <footer className="mt-5 border-t border-slate-100 pt-3 text-xs text-slate-500">依据 · {row.source}</footer></article>;
 const {blocks,links,sources,tips}=organize(row);
 const action=row.title.includes("等待学校审核")?"完成官网报名后即可联系赛事客服，直接开展实战。":row.title;
 return <div className="execution"><small className="text-slate-500">{row.group}</small><h2>{row.title}</h2>
 <div className="flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-blue-900"><Lightbulb size={18} className="mt-1 shrink-0"/><div><small className="font-semibold text-blue-700">核心操作</small><p className="mt-1 font-semibold">{action}</p>{row.date&&<time className="text-xs">{row.date}</time>}</div></div>
 {blocks.map(({label,lines},i)=><div className="instruction" key={i}><h3>{label}</h3><DetailList items={lines}/></div>)}
 {links.length>0&&<div className="mt-4 flex flex-wrap gap-2">{links.map(url=><a key={url} href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"><Paperclip size={14}/>{linkTitle(url)}<ArrowUpRight size={14}/></a>)}</div>}
 {tips.length>0&&<div><h3>重点提示</h3><DetailList items={tips}/></div>}
 <h3>材料打卡</h3>{children}
 {sources.length>0&&<footer className="mt-6 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-500">来源依据 · {sources.join("；")}</footer>}</div>
}







