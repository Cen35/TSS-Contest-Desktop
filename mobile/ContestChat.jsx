import LocalTools from "./LocalTools.jsx";
import {requestAI} from "./requestAI.mjs";
import {reviewSources} from "./scheduleReview.mjs";
import {chatReply} from "./chatReply.mjs";
import {classifyRule} from "./classifyRule.mjs";
import React,{useEffect,useState} from "react";
import {cloud} from "./Cloud.jsx";
import {convertPdf} from "./pdfMarkdown.mjs";

import {wordMarkdown} from "./wordMarkdown.mjs";

const prefix="tss-review-";
function imageData(file){
  return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(file)});
}
export default function ContestChat({context,docs,apply,go}){
  const [turns,setTurns]=useState([]),[text,setText]=useState(""),[files,setFiles]=useState([]),[busy,setBusy]=useState(true),[notice,setNotice]=useState(""),[loaded,setLoaded]=useState(false),[retry,setRetry]=useState(0);
  const [working,setWorking]=useState(false);
  const [evidence,setEvidence]=useState(null);
  const [progress,setProgress]=useState("");
  const [pending,setPending]=useState(null);
  const end=React.useRef(null);
  useEffect(()=>{end.current?.scrollIntoView({block:"nearest"})},[turns,busy,notice]);
  const folder=context.owner+"/"+context.id+"/output",localKey="tss.review."+context.id;
  const bucket=cloud.storage.from("tss-files");
  useEffect(()=>{let live=true;(async()=>{
    try{
      let rows=[];
      if(context.owner){
        for(let offset=0;;offset+=100){
          const {data,error}=await bucket.list(folder,{limit:100,offset,search:prefix,sortBy:{column:"name",order:"asc"}});if(error)throw error;
          for(const item of data.filter(i=>i.name.startsWith(prefix))){
            const {data:file,error}=await bucket.download(folder+"/"+item.name);if(error)throw error;
            rows.push(JSON.parse(await file.text()));
          }
          if(data.length<100)break;
        }
      }else rows=JSON.parse(localStorage.getItem(localKey)||"[]");
      if(live){setTurns(rows);setLoaded(true);setNotice("")}
    }catch(e){if(live)setNotice(e.message)}finally{if(live)setBusy(false)}
  })();return()=>{live=false}},[context.owner,context.id,retry]);
  async function send(e){
    e.preventDefault();if(working||busy||!loaded||!text.trim())return;
    setProgress("");setPending({question:text,names:files.map(f=>f.name)});setText("");setFiles([]);
    setBusy(true);setNotice("");
    try{
      const {data:{session}}=await cloud.auth.getSession();
      if(!session)throw new Error("请在「我的」登录。");
      const sources=[],images=[];
      for(const file of files){
        if(/\.(png|jpe?g|webp)$/i.test(file.name)){
          if(file.size>2800000)throw new Error("图片超过 2.8 MB，请压缩后发送。");
          images.push({source:file.name,data:await imageData(file)});
        }else if(/\.pdf$/i.test(file.name)){
          for(const p of await convertPdf(file))sources.push({...p,source:file.name});
        }else if(/\.docx$/i.test(file.name))sources.push({source:file.name,page:null,text:await wordMarkdown(file)});
        else if(/\.(md|txt)$/i.test(file.name))sources.push({source:file.name,page:null,text:await file.text()});
        else throw new Error("附件支持 Word（.docx）、PDF、Markdown、TXT 和图片。");
      }
      const matched=evidence?.query===text&&!/缺漏|遗漏|漏掉|查漏|补漏|漏了|逐页核对/.test(text)?evidence.result:null;
      const corpus=[...(matched||reviewSources(docs)),...turns.flatMap(t=>t.sources||[]),...sources];
      const request={action:"review",question:text.trim(),sources:corpus,images,schedule:docs.flatMap(d=>d.items.filter(i=>i.category==="赛程节点").map(i=>({topic:i.topic,quote:i.quote,source:i.source||d.source,page:i.page}))),applied:docs.flatMap(d=>d.items.map(i=>i.quote)),history:turns.slice(-12).map(t=>({question:t.question,answer:t.answer}))};
      const last=turns.at(-1);
      const accept=last?.items?.length&&!files.length&&/^(?:好的?[，, ]*)?(?:那(?:你|就)?|你)?(?:直接)?(?:应用|采用|保存)(?:刚才的建议|以上建议|到本场比赛|到当前比赛)?[。！!吧去]*$/.test(text.trim());
      const {data,error}=accept?{data:{answer:"按上一条建议处理。",items:last.items,apply:true}}:await chatReply(request,body=>requestAI(cloud,{body}),setProgress);
      if(error){let body;try{body=await error.context.json()}catch{}throw new Error(body?.message||"请部署支持赛事对话的新版 parse-document 函数。")}
      if(typeof data?.answer!=="string")throw new Error("解析服务未返回对话结果。");
      const record={id:crypto.randomUUID(),question:text.trim(),names:files.map(f=>f.name),sources,references:matched,answer:data.answer,items:(data.items||[]).map(item=>classifyRule(item))};
      if(data.apply&&record.items.length){
        await apply("review-"+(accept?last.id:record.id),{source:"对话核对",items:record.items});
        record.applied=true;record.answer="本轮保存的条目如下。";
      }else if(data.apply)record.answer="本轮没有写入修改。返回的条目缺少能与本场资料匹配的原文依据。";
      if(context.owner){const {error}=await bucket.upload(folder+"/"+prefix+Date.now()+"-"+record.id+".json",new Blob([JSON.stringify(record)],{type:"application/json"}));if(error)throw error}
      else localStorage.setItem(localKey,JSON.stringify([...turns,record]));
      setTurns([...turns,record]);
    }catch(e){setNotice(e.message);setText(current=>current||text);setFiles(files)}finally{setPending(null);setBusy(false)}
  }
  return <div className="contest-chat">
    <button className="self-start" onClick={()=>go(0)}>← 返回本场比赛</button>
    <div className="chat-history" role="log">{turns.map(t=><React.Fragment key={t.id}>
      <div className="chat-user">{t.question}{t.names?.length>0&&<small className="block">{t.names.join(" · ")}</small>}</div>
      <div className="chat-answer">{!t.applied&&/已应用的范围|已按.{0,16}应用|已应用到本场/.test(t.answer)?"这条历史回复没有成功写入记录。":t.answer}{t.applied&&<p className="text-blue-700">已保存 {t.items.length} 条到本场比赛（{[...new Set(t.items.map(item=>item.category))].join("、")}） <button onClick={()=>go(1)}>查看任务与赛程 →</button></p>}
      {!!t.references?.length&&<details><summary>查看检索片段</summary>{t.references.map((p,i)=><p key={i}>{p.source} {p.page!=null&&"第 "+p.page+" 页"} · {p.text}</p>)}</details>}
    {!!t.items?.length&&<details><summary>查看依据</summary>{t.items.map((i,n)=><p key={n}>{i.quote}<small className="block">{i.source} {i.page&&"· 第 "+i.page+" 页"}</small></p>)}</details>}</div>
    </React.Fragment>)}{pending&&<div className="chat-user">{pending.question}<small className="block">{pending.names.join(" · ")}</small></div>}{busy&&<p role="status">{loaded?(progress||"正在回复…"):"正在读取对话…"}</p>}{notice&&<p role="alert">{notice} {!loaded&&<button onClick={()=>setRetry(n=>n+1)}>重试</button>}</p>}<div ref={end}/></div>
    <form onSubmit={send} className="chat-composer">{files.length>0&&<small>{files.map(f=>f.name).join(" · ")}</small>}
      {window.tssLocal&&<LocalTools key={folder} scope={folder} docs={docs} setWorking={setWorking} busy={busy&&loaded} text={text} setText={setText} evidence={evidence} setEvidence={setEvidence}/>}
      <textarea aria-label="消息" placeholder="给赛事 AI 发消息…" rows={2} maxLength={6000} disabled={working} value={text} onChange={e=>setText(e.target.value)}/>
      <div className="flex items-center justify-between"><label>＋ 附件<input className="sr-only" type="file" multiple disabled={busy} accept=".docx,.pdf,.md,.txt,.png,.jpg,.jpeg,.webp" onChange={e=>{setFiles(Array.from(e.target.files));e.target.value=""}}/></label>
      <button className="rounded-lg bg-blue-600 px-4 py-2 text-white" disabled={working||busy||!loaded||!text.trim()}>发送</button></div></form></div>
}
