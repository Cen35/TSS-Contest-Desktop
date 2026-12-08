import React,{useState,useEffect} from "react";
const DAY=86400000;
function useSaved(key,initial){
 const [value,set]=useState(()=>{try{return JSON.parse(localStorage.getItem(key))??initial}catch{return initial}});
 return [value,next=>{set(next);try{localStorage.setItem(key,JSON.stringify(next))}catch{}}];
}
function today(){return new Date(Date.now()+8*3600000).toISOString().slice(0,10)}
function offset(date,days){return date?new Date(Date.parse(date)+days*DAY).toISOString().slice(0,10):""}
export function Schedule({flows,children}){
 const [dates,save]=useSaved("sc17.schedule",{end:"2027-01-20",upload:"",race:""});
 const [now,setNow]=useState(today);
 useEffect(()=>{const id=setInterval(()=>setNow(today()),30000);return ()=>clearInterval(id)},[]);
 const deadlines=[dates.end,null,null,null,null,offset(dates.end,30),offset(dates.upload,30),offset(dates.race,-7),dates.race];
 const remaining=deadlines.map(d=>d?(Date.parse(d)-Date.parse(now))/DAY:null);
 const nextDays=Math.min(...remaining.filter(n=>n!==null&&n>=0));
 const active=remaining.indexOf(nextDays);
 return <>
 <section className="panel relative z-10 mx-2 -mt-6 sm:mx-5">
 <div className="flex flex-wrap items-center justify-between gap-3"><div><h2>倒计时设置</h2><p className="text-sm text-slate-500">{active>=0?"最近节点 · "+flows[active].step.split("｜")[0].replace(/^\d+\.\s*/,""):"暂无待到期节点"}</p></div>
 {active>=0&&<div className={nextDays<7?"text-red-600":"text-indigo-600"}><strong className="text-4xl font-bold tabular-nums">{nextDays}</strong> 天</div>}</div>
 <div className="mt-5 grid gap-3 sm:grid-cols-3">{[["end","报名截止日"],["upload","报告实际上传日"],["race","当级比赛日"]].map(([k,label])=><label className="rounded-xl bg-slate-50 p-3 text-xs font-medium text-slate-600" key={k}>{label}<input className="mt-2 block w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm font-semibold text-slate-900" type="date" value={dates[k]} onChange={e=>save({...dates,[k]:e.target.value})}/></label>)}</div></section>
 <div className="mt-6 grid items-start gap-5 md:grid-cols-2"><section className="panel"><h2>比赛时间轴</h2><ol className="ml-2 mt-4 border-l border-indigo-100 pl-5">{flows.map((t,i)=>{
 const n=remaining[i],past=n!==null&&n<0;
 return <li key={t.step} className="relative pb-3"><span aria-hidden="true" className={"absolute -left-[27px] top-4 h-3 w-3 rounded-full border-2 "+(past?"border-slate-300 bg-slate-300":i===active?"border-indigo-600 bg-indigo-600 motion-safe:animate-pulse":"border-indigo-300 bg-white")}/>
 <details className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"><summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 text-sm font-semibold"><span>{t.step.split("｜")[0].replace(/^\d+\.\s*/,"")}</span>{n===null?<small className="rounded-full bg-slate-200 px-2 py-1 text-slate-600">{[0,5,6,7,8].includes(i)?"待设置":"日期未定"}</small>:<b className={n<7?"text-red-600":"text-indigo-600"}>{n<0?"已过 "+(-n)+" 天":n===0?"今天到期":"剩 "+n+" 天"}</b>}</summary>{deadlines[i]&&<p className="mt-2 text-xs text-slate-500">{deadlines[i]}{i===7?" 24:00":""}</p>}<p className="mt-2 text-sm leading-6">{i===5?"报名截止日后 30 日内上传，可提前上传。":t.detail}</p></details></li>})}</ol></section>{children}</div></>
}
export function materialGroups(content){
 const text=content.material_list;
 const parts=Object.fromEntries(Array.from(text.matchAll(/【([^】]+)】([^【]*)/g),m=>[m[1],m[2].split("依据：")[0]]));
 const core=parts["各级提交清单"].split(/[①-⑥]/).filter(Boolean).map(s=>s.split("：原文")[0].replace(/[。、；]+$/,""));
 return [["当级提交材料",[...core,"检查封二、封三、封四的三份附属文件"]],["前期手续",parts["前期手续"].replace("抖音 IP 账号名称/ID/定位说明","抖音 IP 账号备案信息（名称、ID、定位说明）").split(/；|。|、(?=抖音|《绑定)/).filter(Boolean)],["过程与佐证",parts["过程与佐证"].split("。")[0].split("、").concat("品牌授权书及商标资质（采用店铺授权路径时）")],["运营材料",["《AI智能运营方案》"]]];
}
export function Materials({groups,done,toggle}){
 const all=groups.flatMap(([,items])=>items),n=all.filter(x=>done[x]).length;
 return <><section className="wide"><h2>材料准备进度　{n} / {all.length}</h2><progress aria-label="材料准备进度" value={n} max={all.length}/></section>{groups.map(([name,items])=><section key={name}><h2>{name}</h2>{items.map(x=><label className="material" key={x}><input type="checkbox" checked={!!done[x]} onChange={()=>toggle(x)}/><span>{x.split(/(封[二三四]|[^《》、，。]*承诺书|参赛团队承诺与说明书|实战赛参赛学生知情书)/g).map((s,i)=>/封[二三四]|承诺|知情书/.test(s)?<strong className="urgent" key={i}>{s}</strong>:s)}</span></label>)}</section>)}</>
}


