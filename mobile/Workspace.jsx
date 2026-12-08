import {phaseTasks} from './TaskData';
import React,{useState,useEffect,useRef} from "react";
import {CalendarDays,X,Check} from "lucide-react";
import ExecutionDetail from "./ExecutionDetail";
function saved(key,initial){try{return JSON.parse(localStorage.getItem(key))??initial}catch{return initial}}
const day=86400000;
function shift(date,n){return date?new Date(Date.parse(date)+n*day).toISOString().slice(0,10):""}
function materialButton(label,done,toggle){return <label className="material" key={label}><input type="checkbox" checked={!!done[label]} onChange={()=>toggle(label)}/><span>{label}</span></label>}
export default function Workspace({data,groups,done,toggle,go}){
 const [tab,setView]=useState(0);
 const [dates,setDates]=useState(()=>saved("sc17.schedule",{end:"2027-01-20",upload:"",race:""}));
 const [steps,setSteps]=useState(()=>saved("sc17.flowChecks",{}));
 function persist(key,value,set){set(value);try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
 const deadlines=[dates.end,"","","","",shift(dates.end,30),shift(dates.upload,30),shift(dates.race,-7),dates.race];
 const [final,early,process,operations]=groups.map(g=>g[1]);
 const materials=[[],[],early.slice(0,1),early.slice(1),[],process.filter(x=>/调研|竞品|收益|定位/.test(x)),process.filter(x=>/视频|分镜|运营|复盘/.test(x)),final,final];
 const tasks=phaseTasks(groups).map(row=>({...row,date:row.id==="register"?dates.end:row.date,checked:!!done[row.id]}));
 const flowIds=["register","contact","bind",early[1],"topic",process[0],"publish","freeze","defend"];
 const flows=data.timeline_and_flow.map((t,i)=>({...tasks.find(r=>r.id===flowIds[i]),id:t.step,
   title:t.step.split("｜")[0].replace(/^\d+\.\s*/,""),group:i<5?"前期手续":"当前赛程",
   date:deadlines[i],checked:!!steps[t.step],items:materials[i]}));
 const rows=tab===0?flows.filter(row=>row.group==="当前赛程"):tasks;
 function check(row){if(tab===1)toggle(row.id);else persist("sc17.flowChecks",{...steps,[row.id]:!steps[row.id]},setSteps)}
 const datesPanel=[["end","报名截止"],["upload","报告上传"],["race","当级比赛"]].map(([k,label])=><label key={k}>{label}<input type="date" value={dates[k]} onChange={e=>persist("sc17.schedule",{...dates,[k]:e.target.value},setDates)}/></label>);
 return <TaskWorkbench title="AI 电商实战赛" subtitle="第十七届三创赛" canCheck={()=>true} tab={tab} setView={setView} rows={rows} check={check} datesPanel={datesPanel} renderDetail={current=><ExecutionDetail row={current} done={done} toggle={tab===0?()=>check(current):toggle}>{current.items.length?current.items.map(x=>materialButton(x,done,toggle)):<p className="text-sm text-slate-500">此步骤未单列提交材料。</p>}</ExecutionDetail>}/>;
}
export function TaskWorkbench({refresh,title,subtitle,tab,setView,rows,check,canCheck=row=>!row.actions||row.actions.length>0,datesPanel,expandDates,renderDetail,notice,pending=false}){
 const [selected,select]=useState(null),[drawer,show]=useState(false);
 const [now,setNow]=useState(Date.now);
 const dialog=useRef(null);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),60000);return ()=>clearInterval(timer)},[]);
 useEffect(()=>{if(drawer&&!dialog.current.open)dialog.current.showModal();else if(!drawer&&dialog.current.open)dialog.current.close()},[drawer]);
 useEffect(()=>{const mq=matchMedia("(min-width:768px)");const resize=()=>{if(mq.matches)show(false)};mq.addEventListener("change",resize);return ()=>mq.removeEventListener("change",resize)},[]);
 const current=rows.find(x=>x.id===selected)||rows.find(x=>!x.checked)||rows[0];
 function open(row){select(row.id);if(!matchMedia("(min-width:768px)").matches)show(true)}
 function status(row){if(row.checked)return ["已完成","muted"];if(!row.date)return /封[二三四]|承诺|知情/.test(row.title)?["易漏","urgent"]:["待办","normal"];const n=Math.round((Date.parse(row.date)-Date.parse(new Date(now+8*3600000).toISOString().slice(0,10)))/day);return n<0?["已过期","muted"]:n===0?["今天","urgent"]:["剩余"+n+"天",n<7?"urgent":"normal"]}
 function list(row){const [label,color]=status(row);return <div key={row.id} className={"g-row "+(current.id===row.id?"selected":"")}>{check&&canCheck(row)&&<button disabled={pending} className="circle" aria-label={row.title+"完成状态"} aria-pressed={row.partial?"mixed":row.checked} onClick={()=>check(row)}>{row.partial?"−":row.checked&&<Check size={12}/>}</button>}<button className="g-choice" onClick={()=>open(row)}>{tab===0&&<span className="timeline-dot" aria-hidden="true"/>}<span title={row.title} className={"min-w-0 truncate "+(color==="muted"?"line-through text-slate-400":"")}>{row.title}</span>{check&&<small className={color}>{row.progress||("● "+label)}</small>}<CalendarDays size={13}/></button></div>}
 const detail=current?renderDetail(current):null;
 return <div className="g-work"><div className="g-list"><div className="g-heading">{subtitle&&<small>{subtitle}</small>}<h1>{title}</h1>{refresh&&<button type="button" onClick={refresh} className="text-sm text-blue-600">刷新本场数据</button>}</div>
 <div className="flex gap-3 py-2 text-sm">{["赛程节点","执行任务"].map((v,i)=><button key={v} aria-pressed={tab===i} className={tab===i?"font-bold text-blue-700":""} onClick={()=>{setView(i);select(null)}}>{v}</button>)}</div>{<details key={tab} open={expandDates||undefined} className="g-dates"><summary>赛程日期</summary>{datesPanel}</details>}
 {notice}{Array.from(new Set(rows.map(x=>x.group))).map(group=><details key={tab+":"+group}><summary>{group} <small>{rows.filter(x=>x.group===group&&!x.checked).length}</small></summary>{rows.filter(x=>x.group===group&&!x.checked).map(list)}{tab===1&&rows.some(x=>x.group===group&&x.checked)&&<details><summary>已完成</summary>{rows.filter(x=>x.group===group&&x.checked).map(list)}</details>}</details>)}
 {tab===0&&check&&<details><summary>已完成 <small>{rows.filter(x=>x.checked).length}</small></summary>{rows.filter(x=>x.checked).map(list)}</details>}</div><article className="g-detail hidden md:block">{detail}</article>
 <dialog ref={dialog} className="g-sheet" onClose={()=>show(false)} aria-label="任务详情"><button autoFocus className="float-right" aria-label="关闭详情" onClick={()=>show(false)}><X/></button>{detail}</dialog></div>
}











