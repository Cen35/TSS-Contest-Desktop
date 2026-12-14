import React,{useRef,useState,useEffect} from "react";
import {Mic,Square,Search} from "lucide-react";
import {reviewSources} from "./scheduleReview.mjs";
import {splitSources} from "./chatReply.mjs";

export default function LocalTools({scope,docs,text,setText,busy,setWorking,setEvidence,evidence}){
 const [state,status]=useState(""),[message,note]=useState(""),[hits,show]=useState([]);
 useEffect(()=>{setWorking(!!state)},[state]);
 const current=useRef(null),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;current.current?.cancel()}},[]);
 useEffect(()=>{show([]);setEvidence(null)},[text,docs]);
 async function record(){
  if(current.current)return current.current.stop();
  let stream,ctx,timer,node;
  function cancel(){clearTimeout(timer);node?.disconnect();stream?.getTracks().forEach(x=>x.stop());ctx?.close().catch(()=>{});current.current=null}
  status("正在请求麦克风权限");note("");
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true});
   if(!alive.current)return cancel();
   ctx=new AudioContext({sampleRate:16000});
   await ctx.resume();
   if(!alive.current)return cancel();
   const input=ctx.createMediaStreamSource(stream),chunks=[];
   node=ctx.createScriptProcessor(4096,1,1);
   node.onaudioprocess=e=>chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
   input.connect(node);node.connect(ctx.destination);
   async function stop(){
    if(!current.current)return;
    cancel();status("正在本地转写…");
    try{
     if(!chunks.length)throw Error("录音太短，请重新录制");
     const data=new Float32Array(chunks.length*4096);
     chunks.forEach((a,i)=>data.set(a,i*4096));
     const audio=new Uint8Array(Int16Array.from(data,x=>Math.max(-1,Math.min(1,x))*32767).buffer);
     const result=await window.tssLocal.run({audio});
     if(!alive.current)return;
     if(!result)throw Error("未听清，请靠近麦克风重试");
     setText(old=>(old+result).slice(0,6000));note("转写已填入，请核对后发送");
    }catch(e){note(e.message)}finally{status("")}
   }
   current.current={cancel,stop};status("录音中");timer=setTimeout(stop,59000);
  }catch(e){cancel();status("");note("无法录音，请检查麦克风及 Windows 麦克风权限")}
 }
 async function search(){
  note("");show([]);setEvidence(null);
  const pages=reviewSources(docs).filter(p=>p.text?.trim());
  if(!pages.length)return note("请先在文件管理中解析并应用本场资料");
  const lines=splitSources(pages,300).flat();
  if(lines.length>600)return note("资料超过 600 段，请缩小本场资料范围");
  status("正在本地检索…");
  try{
   const order=await window.tssLocal.run({query:text,scope,lines:lines.map(x=>x.text)});
   const result=order.map(i=>lines[i]);show(result);setEvidence({query:text,result});
  }catch(e){note(e.message)}finally{status("")}
 }
 const recording=state==="录音中";
 return <div className="local-tools">
 <div style={{display:"flex",alignItems:"center",gap:14,flexWrap:"wrap"}}>
 <button type="button" disabled={!recording&&(busy||!!state)} onClick={record} style={{color:recording?"#bd3028":"#135ec1"}}>{recording?<Square size={16}/>:<Mic size={16}/>}{recording?"结束录音":"语音输入"}</button>
 <button type="button" disabled={!!state||!text.trim()||busy} onClick={search}><Search size={16}/>本场检索</button>
 <small role="status">{state||message||"本地处理 · 录音最长 59 秒"}</small></div>
 {!!hits.length&&<div style={{maxHeight:"22vh",overflowY:"auto",marginTop:8}}>
 <label><input type="checkbox" checked={!!evidence} onChange={e=>setEvidence(e.target.checked?{query:text,result:hits}:null)}/> 发送时优先引用以下片段（查漏仍核对全文）</label>
 {hits.map((x,i)=><p key={i}><b>{x.source||"本场资料"} {x.page!=null&&" · 第 "+x.page+" 页"}</b><br/>{x.text}</p>)}</div>}
 </div>
}
