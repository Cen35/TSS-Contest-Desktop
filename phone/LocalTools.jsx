import React,{useEffect,useRef,useState} from "react";
import {reviewSources} from "./scheduleReview.mjs";
import {splitSources} from "./chatReply.mjs";
let model,dict;
function bytes(id){return Uint8Array.from(atob(document.getElementById(id).textContent),s=>s.charCodeAt(0))}
async function load(){
 const ort=window.ort;
 ort.env.wasm.numThreads=1;
 const wasm=URL.createObjectURL(new Blob([bytes("binary")],{type:"application/wasm"}));
 ort.env.wasm.wasmPaths={wasm,mjs:URL.createObjectURL(new Blob([bytes("module140")],{type:"text/javascript"}))};
 dict=new Map(new TextDecoder().decode(bytes("words")).split(/\r?\n/).map((w,i)=>[w,i]));
 return ort.InferenceSession.create(bytes("weights"),{executionProviders:["wasm"]});
}
async function embed(s){
 const ids=[101,...Array.from(s.normalize("NFKC").toLowerCase().replace(/\s/g,"")).slice(0,500).map(c=>dict.get(c)??100),102];
 const make=x=>new window.ort.Tensor("int64",BigInt64Array.from(x,BigInt),[1,ids.length]);
 const out=await model.run({input_ids:make(ids),attention_mask:make(ids.map(()=>1)),token_type_ids:make(ids.map(()=>0))});
 const v=out.last_hidden_state.data.slice(0,512),n=Math.hypot(...v)||1;
 return v.map(x=>x/n);
}
export default function LocalTools({docs,text,setText,busy,setWorking,setEvidence,evidence}){
 const [msg,note]=useState(""),[hits,show]=useState([]),[running,run]=useState(false);
 const cache=useRef(new Map()),active=useRef(true);
 useEffect(()=>{active.current=true;return()=>{active.current=false}},[]);
 useEffect(()=>{show([]);setEvidence(null)},[text,docs]);
 async function search(){
  const src=splitSources(reviewSources(docs).filter(x=>x.text?.trim()),240).flat();
  if(!src.length)return note("请先核对并应用比赛资料");
  if(src.length>180)return note("本场资料超过 180 段，请缩小范围");
  run(true);setWorking(true);note("加载本地向量模型…");
  try{
   if(!model)model=await load();
   const q=await embed("为这个句子生成表示以用于检索相关文章："+text),scores=[];
   for(const x of src){
    if(!active.current)return;
    note("检索中 "+(scores.length+1)+" / "+src.length);
    if(!cache.current.has(x.text))cache.current.set(x.text,await embed(x.text));
    scores.push([q.reduce((a,b,i)=>a+b*cache.current.get(x.text)[i],0),x]);
   }
   const result=scores.sort((a,b)=>b[0]-a[0]).slice(0,5).map(a=>a[1]);show(result);setEvidence({query:text,result});note("");
  }catch{note("本机无法运行检索模型，请更新系统 WebView 或直接发送问题")}
  finally{run(false);setWorking(false)}
 }
 function voice(){
  if(window.tssWord?.speak){
    window.tssWord.speak();note("请说话，系统将自动结束录音");
    const timer=setInterval(()=>{
     const r=window.tssWord.transcript();
     if(!active.current||r){clearInterval(timer);if(active.current){if(r==='!')note('无法识别，请检查麦克风权限或使用输入法');else{setText(x=>(x+r).slice(0,6000));note('请核对转写文字')}}}
    },400);setTimeout(()=>clearInterval(timer),65000);return
  }
  if(window.tssVoice){window.tssVoice.listen();return}
  document.querySelector(".chat-composer textarea")?.focus();note("请点击系统输入法的麦克风，说完后核对文字")
 }
 useEffect(()=>{const cb=e=>{if(e.detail)setText(x=>(x+e.detail).slice(0,6000));else note("未收到语音，请改用输入法麦克风")};window.addEventListener("tss-speech",cb);return()=>window.removeEventListener("tss-speech",cb)},[]);
 return <div style={{fontSize:14,lineHeight:1.6}}>
 <button type="button" disabled={busy||running} onClick={voice} style={{color:"#1556ab",padding:8}}>语音输入</button>
 <button type="button" disabled={busy||running||!text.trim()} onClick={search} style={{color:"#1556ab",padding:8}}>本场检索</button>
 <small role="status">{msg}</small>
 {!!hits.length&&<div style={{overflowY:"auto",maxHeight:"22vh"}}><label><input type="checkbox" checked={!!evidence} onChange={e=>setEvidence(e.target.checked?{query:text,result:hits}:null)}/>发送时优先引用检索结果</label>{hits.map((x,i)=><p key={i}><b>{x.source} {x.page!=null&&"第 "+x.page+" 页"}</b><br/>{x.text}</p>)}</div>}</div>
}

