import OverviewList from "./OverviewList.jsx";
import {formatTextToArray} from "./overviewText.mjs";
import {normalizeDocument} from "./taskAdapter.mjs";
import {Timeline} from "./DraftEditor.jsx";
import ScoreDetails from "./ScoreDetails.jsx";
import {submissionSource} from "./submissionRules.mjs";
import {encyclopediaGroups} from "./cleanText.mjs";
import NoticeList from "./NoticeList.jsx";
import DetailList from "./DetailList.jsx";
import {directionSections} from "./directionSections.mjs";
import {taskGroups} from "./taskGroups.mjs";
import {classifyRule,sectionOwners} from "./classifyRule.mjs";
import {requirementLines} from "./requirementLines.mjs";
import {TaskWorkbench} from "./Workspace.jsx";
import {organize,sourceHeadings} from "./organizeRules.mjs";
import ContestChat from "./ContestChat.jsx";
import React,{useState,useEffect} from "react";
import {cloud} from "./Cloud.jsx";

const prefix="tss-applied-";
export function isWorkspaceObject(name){return name.startsWith(prefix)}
export async function applyRules(context,sourceId,document){
  if(!document || (document.items==null && document.tasks==null))throw new Error("规则缺少任务条目。");
  document=normalizeDocument(document);
  const record={...document,sourceId};
  if(context.owner){
    const path=context.owner+"/"+context.id+"/output/"+prefix+crypto.randomUUID()+".json";
    const {error}=await cloud.storage.from("tss-files").upload(path,new Blob([JSON.stringify(record)],{type:"application/json"}));
    if(error)throw error;
  }else{
    const key="tss.applied."+context.id;
    const docs=JSON.parse(localStorage.getItem(key)||"{}");
    docs[sourceId]=record;localStorage.setItem(key,JSON.stringify(docs));
  }
}
export async function readRules({id,owner}){
  if(!owner)return Object.values(JSON.parse(localStorage.getItem("tss.applied."+id)||"{}"));
  const folder=owner+"/"+id+"/output",bucket=cloud.storage.from("tss-files"),docs=new Map();
  for(let offset=0;;offset+=100){
    const {data,error}=await bucket.list(folder,{limit:100,offset,search:prefix,sortBy:{column:"created_at",order:"asc"}});
    if(error)throw error;
    for(const row of data.filter(r=>isWorkspaceObject(r.name))){
      const response=await bucket.download(folder+"/"+row.name);if(response.error)throw response.error;
      const doc=JSON.parse(await response.data.text());docs.set(doc.sourceId,doc);
    }
    if(data.length<100)break;
  }
  return [...docs.values()];
}
export function AppliedPages({context,name,tab,go,apply}){
  const [docs,setDocs]=useState(null),[error,setError]=useState(""),[retry,setRetry]=useState(0);
  const [selected,select]=useState(null);
  const [checks,setChecks]=useState(new Set()),[pending,setPending]=useState(false);
  const checkKey="tss.workspace.checks."+context.id;
  useEffect(()=>{let live=true;
    (async()=>{try{
      const documents=(await readRules(context)).map(normalizeDocument);
      let checked;
      if(context.owner){
        const keys=[];for(let offset=0;;offset+=500){
          const {data,error}=await cloud.from("task_checks").select("task_key").eq("competition_id",context.id).order("task_key").range(offset,offset+499);
          if(error)throw error;keys.push(...data.map(x=>x.task_key));if(data.length<500)break;
        }checked=keys;
      }else checked=JSON.parse(localStorage.getItem(checkKey)||"[]");
      if(live){setDocs(documents);setChecks(new Set(checked));setError("")}
    }catch(e){if(live)setError(e.message)}})();
    return ()=>{live=false};
  },[context.id,context.owner,retry]);
  async function toggle(selection, desired){
    const ids=Array.isArray(selection)?selection:[selection];
    if(pending||!ids.length)return;
    setPending(true);
    try{
      const complete=desired??!ids.every(key=>checks.has(key));
      const next=new Set(checks);
      for(const key of ids){if(complete)next.add(key);else next.delete(key)}
      if(context.owner){
        const table=cloud.from("task_checks");
        const {error}=complete
          ?await table.upsert(ids.map(task_key=>({competition_id:context.id,task_key})),{onConflict:"competition_id,task_key",ignoreDuplicates:true})
          :await table.delete().eq("competition_id",context.id).in("task_key",ids);
        if(error)throw error;
      }
      else localStorage.setItem(checkKey,JSON.stringify([...next]));
      setChecks(next);setError("");window.dispatchEvent(new CustomEvent("tss-feedback",{detail:next.size>checks.size?"已标记完成":"已恢复为待办"}));
    }catch(e){setError(e.message)}finally{setPending(false)}
  }
  const rows=new Map();
  for(const doc of docs||[]){
    const pages=sourceHeadings(doc);
    const owners=sectionOwners(doc.items);
    const sections=directionSections(doc);
    const covered=new Set(sections.filter(r=>r.quote!==r.topic).map(r=>r.topic));
    for(const original of [...sections,...doc.items.filter(r=>r.category!=="参赛方向"||!covered.has((r.topic||"").replace(/^\d+[.、\s]*/,"")))]){
    const classified=classifyRule(original,owners);
    const item=original.phase==="核心任务"?{...classified,phase:original.phase}:classified;
    const key=item.category+"\n"+(item.phase||"")+"\n"+(item.category==="计分点"?JSON.stringify([item.topic,item.scoring,item.bonus_policy,item.exam_info]):"")+(["参赛方向","赛程节点"].includes(item.category)?JSON.stringify([item.topic,item.eventTime])+"\n":"")+item.quote;
    if(!rows.has(key)||doc.sourceId?.startsWith("review-")){
      const heading=pages.filter(p=>p.page===item.page).flatMap(p=>p.sections).find(s=>s.line.includes(item.quote.split("\n")[0]))?.heading;
      rows.set(key,{...item,source:item.source||doc.source,reviewed:doc.sourceId?.startsWith("review-"),heading,refs:rows.get(key)?.refs||new Set()});
    }
    if(item.source||doc.source||item.page)rows.get(key).refs.add((item.source||doc.source)+(item.page?" · 第 "+item.page+" 页":""));
  }
  }
  const signupLinks=new Map();
  for(const doc of docs||[]){
    const text=(doc.pages||[]).map(p=>p.text).join("\n");
    for(const match of text.matchAll(/(?:https?:\/\/|www\.)[a-z0-9.-]+(?:\/[a-z0-9_./?=&%#~-]*)?/gi)){
      const context=text.slice(Math.max(0,match.index-100),match.index);
      if(!/报名|注册|登记/.test(context))continue;
      const url=match[0].replace(/[.,;]+$/,"");
      try{
        const target=new URL(url.startsWith("www.")?"https://"+url:url);
        signupLinks.set(target.href,target.hostname.replace(/^www\./i,""));
      }catch{continue}
    }
  }
  const all=[...rows.values()];
  // Store a fixed-length identity so long quotations fit the existing task_checks schema.
  function id(row){let a=2166136261,b=5381;for(const c of row.category+row.quote){a=Math.imul(a^c.charCodeAt(0),16777619);b=Math.imul(b,33)^c.charCodeAt(0)}return "rule-"+(a>>>0).toString(16)+"-"+(b>>>0).toString(16)}
  const [clock,setClock]=useState(Date.now);
  useEffect(()=>{
    const timer=setInterval(()=>setClock(Date.now()),60000);
    return ()=>clearInterval(timer);
  },[]);
  const today=Math.floor((clock+28800000)/86400000)*86400000;
  const groupedTasks=taskGroups(all,id,checks);
  const signup=groupedTasks.filter(row=>!row.checked && row.registrationEnd>=today).sort((a,b)=>a.registrationEnd-b.registrationEnd)[0];
  const taskRows=groupedTasks.flatMap(row=>row.actions),done=taskRows.filter(r=>checks.has(id(r))).length;
  const categories=tab===5?["赛事概况","参赛方向"]:tab===3?["注意事项","常见问题"]:tab===2?["计分点"]:[];
  const refs=r=>r.refs.size>0&&<small className="mt-2 block text-slate-500">依据 · {submissionSource(r.refs,name)}</small>;
  const filtered=all.filter(r=>categories.includes(r.category));
  const dates=all.filter(r=>r.category==="赛程节点"&&!/报名/.test((r.topic||"")+r.quote)&&/截止|截至/.test(r.quote)).flatMap(r=>{
    const matches=[...r.quote.matchAll(/(20\d{2})[年./-](\d{1,2})[月./-](\d{1,2})日?/g)];
    if(matches.length!==1)return [];
    const [,y,m,d]=matches[0],now=new Date(),delta=(Date.UTC(+y,+m-1,+d)-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/86400000;
    return delta>=0?[{r,delta}]:[];
  }).sort((a,b)=>a.delta-b.delta);
  const hasOverview=tab===5 && filtered.some(r=>r.category==="赛事概况" && formatTextToArray(r.quote).length);
  const hasDirections=tab===5 && filtered.some(r=>r.category==="参赛方向" && r.quote.trim());
  if(tab===5 && docs && !error && !hasOverview && !hasDirections && !signupLinks.size){
    return <div className="contest-start"><section>
      <h2>暂无赛事百科资料</h2>
      <p>导入赛事通知，核对并应用解析草稿后，即可查看赛事概况和参赛方向</p>
      <button className="import-action" onClick={()=>go(4)}>前往文件管理</button>
    </section></div>;
  }
  if(tab===6&&docs)return <ContestChat context={context} docs={docs} apply={async(sourceId,doc)=>{await applyRules(context,sourceId,doc);const stored=(await readRules(context)).map(normalizeDocument);const saved=stored.find(d=>d.sourceId===sourceId);if(!saved||!doc.items.every(i=>saved.items.some(r=>r.category===i.category&&r.quote===i.quote&&r.topic===(i.topic||""))))throw new Error("保存后未能核实修改，请刷新本场比赛后重试。");setDocs(stored)}} go={go}/>;
  if(docs && !error && !all.length && [1,2,3].includes(tab)){
    const heading={1:"任务",2:"评分细则",3:"注意事项"}[tab];
    const message={1:"暂无赛程节点和执行任务",2:"暂无计分规则",3:"暂无注意事项"}[tab];
    return <div className="contest-start">{tab===1&&<h1>{heading}</h1>}<section><h2>{message}</h2><p>导入本场比赛的资料，核对并应用解析草稿后即可查看</p><button className="import-action" onClick={()=>go(4)}>前往文件管理</button></section></div>;
  }
  if(tab===1)return <AppliedWorkbench name={name} all={all} checks={checks} id={id} toggle={toggle} pending={pending} refs={refs} loaded={!!docs} error={error} retry={()=>setRetry(n=>n+1)} go={go}/>;
  if(tab===0 && docs && !error && !all.length)return <div className="contest-start">
    <header><h1>{name}</h1><button onClick={()=>go(5)}>赛事百科 ›</button></header>
    <section><h2>添加赛事资料</h2><p>导入竞赛通知或规则，核对解析结果后，就能在这里跟进任务和截止日期</p>
    <button className="import-action" onClick={()=>go(4)}>前往文件管理</button></section>
    <nav aria-label="比赛工具"><button onClick={()=>go(1)}>任务工作台 ›</button><button onClick={()=>go(6)}>赛事 AI 对话 ›</button></nav>
  </div>;
  return <div className={"wide mx-auto w-full max-w-4xl p-4 md:p-10"+(tab===0?" contest-overview":"")}>
    {error&&<p role="alert">{error} <button onClick={()=>setRetry(n=>n+1)}>重新读取</button></p>}
    {tab===0?<><article className="rounded-2xl bg-white p-5 text-gray-900"><h1 className="text-2xl font-bold">{name}</h1><button onClick={()=>go(5)}>赛事百科 →</button></article>
    {taskRows.length>0?<section>
    <h2>总进度 · {done} / {taskRows.length}</h2>
    <progress aria-label="任务总进度" max={taskRows.length} value={done}/>
    <div style={{display:"flex",justifyContent:"space-between",margin:"10px 0 16px",fontSize:14,color:"#465670"}}>
      <span>完成率 {Math.round(done*100/taskRows.length)}%</span><span>剩余 {taskRows.length-done} 项</span>
    </div>
    <details style={{borderTop:"1px solid #e6eaf1",paddingTop:14}}>
      <summary style={{fontSize:15,fontWeight:600,cursor:"pointer"}}>按任务组查看进度</summary>
      {Array.from(new Set(groupedTasks.filter(g=>g.actions.length).map(g=>g.group||"其他任务"))).map(label=>{
        const items=groupedTasks.filter(g=>(g.group||"其他任务")===label).flatMap(g=>g.actions);
        const n=items.filter(r=>checks.has(id(r))).length;
        return <div key={label} style={{display:"grid",gridTemplateColumns:"minmax(0,1fr) 35% auto",gap:14,alignItems:"center",marginTop:15,fontSize:14}}>
          <span style={{overflowWrap:"anywhere"}}>{label}</span>
          <progress aria-label={label} style={{width:"100%",height:8,margin:0,accentColor:"#2563eb"}} max={items.length} value={n}/>
          <span>{n} / {items.length}</span>
        </div>
      })}
    </details></section>:<p>暂无任务进度，导入含任务的资料后即可查看</p>}
    {signup?<section><h2>距离{signup.title}截止</h2>
      <strong className="text-5xl text-blue-700">{(signup.registrationEnd-today)/86400000}</strong> 天
      <label className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-3 text-[15px]"><input type="checkbox" className="h-5 w-5 accent-blue-600" checked={false} disabled={pending} onChange={()=>toggle(signup.actions.flatMap(r=>r.memberIds||[id(r)]),true)}/>我已报名</label>
    </section>:dates[0]&&<section><h2>最近截止日期 · 还有 {dates[0].delta} 天</h2>{dates[0].r.quote}{refs(dates[0].r)}</section>}
    <div className="flex flex-wrap gap-3"><button className="rounded-lg bg-blue-600 px-5 py-3 text-white" onClick={()=>go(1)}>前往任务工作台 →</button><button className="rounded-lg border px-5 py-3" onClick={()=>go(6)}>赛事 AI 对话</button></div></>:<>
    
    {tab===5&&signupLinks.size>0&&<section><h2>报名入口</h2>{Array.from(signupLinks,([href,label])=><span className="mr-2 mb-2 inline-block max-w-full" key={href}><a className="inline-flex max-w-full items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-800" href={href} onClick={e=>{if(window.tssWord?.visit){e.preventDefault();window.tssWord.visit(href)}}} target="_blank" rel="noopener noreferrer" title={href}><span aria-hidden="true">🔗</span><span className="truncate">{/(^|\.)kdocs\.cn$/i.test(label)?"打开登记文档":"访问报名网站"} · {label}</span></a></span>)}</section>}
    {tab===3&&docs&&<><NoticeList items={filtered} tasks={all.filter(r=>r.category==="任务要求")}/></>}
    {tab===2&&docs&&<ScoreDetails items={filtered} contest={name}/>}
    {tab===5&&hasOverview&&<section className="overview-panel"><h2>赛事概况</h2>{encyclopediaGroups(organize(filtered.filter(r=>formatTextToArray(r.quote).length),"赛事概况")).map(([label,entries])=>{
      const rows=entries.filter(r=>formatTextToArray(r.quote).length);
      if(!rows.length)return null;
      return <details key={label} className="overview-group"><summary>{label}</summary>{rows.map(r=><div className="py-2" key={id(r)}><OverviewList value={r.quote}/>{r.refs.size>0&&<details className="mt-2 text-xs text-slate-500"><summary>查看依据</summary>{refs(r)}</details>}</div>)}</details>;
    })}</section>}
    {tab!==2&&tab!==3&&categories.filter(category=>category!=="赛事概况"&&hasDirections).map(category=><section key={category}><h2>{category}</h2>{(tab===5?encyclopediaGroups(organize(filtered,category)):organize(filtered,category)).map(([label,entries])=>category==="参赛方向"&&entries.every(r=>r.quote===label)?<p className="px-4 py-3" key={label}>{label}</p>:<details key={category+label} className="my-2 rounded-xl border bg-white px-4">
      <summary className="cursor-pointer py-3 font-semibold">{label} <small className="text-slate-500">{category==="参赛方向"?"":entries.length}</small></summary>
      <ul>{entries.filter(r=>category!=="参赛方向"||r.quote!==label).map((r,index)=><li key={id(r)} className="border-t py-3">
        {r.topic&&r.topic!==label&&entries[index-1]?.topic!==r.topic&&<h3 className="mb-2 font-semibold">{r.topic}</h3>}

        <button className="text-left" aria-expanded={selected===id(r)} onClick={()=>select(selected===id(r)?null:id(r))}>{r.quote}</button>
        {selected===id(r)&&<div className="mt-2 whitespace-pre-wrap">{refs(r)}</div>}
      </li>)}</ul></details>)}</section>)}</>}
    {!error&&(!docs?<p>正在读取赛事资料…</p>:tab!==5&&(!all.length||tab!==0&&tab!==2&&tab!==3&&!filtered.length)&&<p>本页暂无已应用的条目。 <button onClick={()=>go(4)}>前往文件管理 →</button></p>)}
  </div>
}

function AppliedWorkbench({name,all,checks,id,toggle,pending,refs,loaded,error,retry,go}){
  const [tab,setView]=useState(0);
  const category=tab?"任务要求":"赛程节点";
  const schedule=all.filter(rule=>rule.category==="赛程节点"&&/日期|时间|截止|截至|[年月日]|\d[-./]\d/.test(rule.quote));
  const dated=new Set(schedule);
  const rows=tab?taskGroups(all,id,checks):organize(all.filter(rule=>!dated.has(rule)),category).flatMap(([group,entries])=>entries.map(rule=>({id:id(rule),title:rule.topic||rule.quote,group,rules:[rule]})));
  const dateGroups=new Map();
  for(const rule of schedule){
    const key=JSON.stringify([...rule.refs].sort());
    if(!dateGroups.has(key))dateGroups.set(key,[]);
    dateGroups.get(key).push(rule);
  }
  const datesPanel=schedule.length?<><Timeline items={schedule}/>{Array.from(dateGroups,([key,rules])=><div key={key}>{refs(rules[0])}</div>)}</>:<p className="py-2 text-sm text-slate-500">本场资料暂无赛程日期。</p>;
  const notice=error?<p role="alert">{error} <button onClick={retry}>重新读取</button></p>:!loaded?<p>正在读取赛事资料…</p>:!rows.length&&(tab===1||!schedule.length)?<p>暂无已应用的{category}。 <button onClick={()=>go(4)}>前往文件管理 →</button></p>:null;
  return <TaskWorkbench refresh={retry} title={name} tab={tab} setView={setView} rows={rows} datesPanel={datesPanel} expandDates={tab===0&&schedule.length>0&&!rows.length} notice={notice} pending={pending} check={tab?row=>toggle(row.actions.flatMap(r=>r.memberIds||[id(r)]),!row.checked):null} renderDetail={row=><article className={tab===1&&/营销方案/.test(row.title)?"execution marketing-plan":"execution"}>
    <small className="text-slate-500">{row.group}</small>{tab===1&&/营销方案/.test(row.title)?<label className="plan-task"><input type="checkbox" checked={row.checked} disabled={pending||!row.actions.length} onChange={()=>toggle(row.actions.flatMap(r=>r.memberIds||[id(r)]),!row.checked)}/>{row.title}<small>{row.checked?"已完成":"待完成"}</small></label>:<h2>{row.title}</h2>}
    {row.actions?.length>1&&<p>已完成 {row.progress} 项任务</p>}
    {row.requirements?.length>0&&<section className="submission-points"><h3>作品提交要求</h3>
      {/营销方案/.test(row.title)?<ul className="plan-points">{row.requirements.flatMap(r=>
        r.quote.replace(/\*{2,}/g,"").split(/[，,；;](?=\s*(?:A4|PDF|语言|除封面|自行设计))/i)
          .map((part,i)=><li key={id(r)+":"+i}><DetailList items={part.trim()}/></li>)
      )}</ul>:<ul className="mt-2 space-y-2">{row.requirements.map(r=><li key={id(r)}><label className="flex items-start gap-2"><input className="mt-1 shrink-0" type="checkbox" checked={checks.has(id(r))} disabled={pending} onChange={()=>toggle(id(r))}/><div className="min-w-0 flex-1"><DetailList items={r.displayQuote||r.quote}/></div></label></li>)}</ul>}
      <small className="mt-2 block text-right text-slate-500">{submissionSource(row.requirements.flatMap(r=>[...r.refs]),name)&&"依据："+submissionSource(row.requirements.flatMap(r=>[...r.refs]),name)}</small>
    </section>}
    {row.outline&&<section className="plan-outline"><h3>方案内容（包括但不限于）</h3><DetailList items={row.outline.quote}/><small>{submissionSource(row.outline.refs,name)}</small></section>}
    {row.rules.map((rule,index)=>rule.category==="作品要求"?null:<section key={id(rule)} className="parsed-requirement">
      {tab===1&&index===row.actions.length&&<h3>{row.outline?"补充要求与提醒":"注意事项"}</h3>}
      {rule.actionPhase&&<small>{rule.actionPhase}</small>}
      {tab===1?<><DetailList items={[rule.displayQuote||rule.quote,rule.formula]}/>{rule.requirements?.length>0&&<DetailList items={rule.requirements} check={{has:line=>checks.has(id({...rule,quote:JSON.stringify([id(rule),line])})),toggle:line=>toggle(id({...rule,quote:JSON.stringify([id(rule),line])})),disabled:pending}}/>}{rule.tips?.length>0&&<><h3>避坑指南</h3><DetailList items={rule.tips}/></>}</>:<DetailList items={rule.displayQuote||rule.quote}/>}
      {rule.links?.map(href=><p key={href}><a className="text-blue-700 underline" href={href} target="_blank" rel="noopener noreferrer" onClick={e=>{if(window.tssWord?.visit){e.preventDefault();window.tssWord.visit(href)}}}>打开登记表</a></p>)}
      {rule.actionPhase&&!/营销方案/.test(row.title)&&<label><input type="checkbox" checked={checks.has(id(rule))} disabled={pending} onChange={()=>toggle(rule.memberIds||id(rule),!checks.has(id(rule)))}/> 标记为已完成</label>}
      {tab===1&&rule.refs.size>0?<small className="mt-2 block text-right text-slate-500">依据：{submissionSource(rule.refs,name)}</small>:refs(rule)}
    </section>)}</article>}/>;
}

