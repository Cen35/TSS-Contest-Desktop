import React, {useState} from "react";
import {cloud} from "./Cloud.jsx";

export default function AISettings(){
  const [engine,setEngine]=useState(null);
  const [key,setKey]=useState(""),[suffix,setSuffix]=useState(null);
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[ready,setReady]=useState(false);
  async function request(action){
    setBusy(true);setMessage("");
    try{
      const {data,error}=await cloud.functions.invoke("ai-key",{body:action==="bind"?{action,key:key.trim()}:{action}});
      if(error){
        const detail=await error.context?.json?.().catch(()=>null);
        throw new Error(detail?.message||"无法连接 AI 设置服务，请检查网络和云函数部署。");
      }
      setEngine(null);cloud.functions.invoke("parse-document",{body:{action:"engine-status"}}).then(({data})=>setEngine(data?.version?data:null)).catch(()=>{});setSuffix(data.suffix);setReady(true);
      if(action==="bind")setMessage(data.available?"已验证并绑定。":"已绑定。当前余额不足，充值后可用于解析。");
      if(action==="remove")setMessage("已解绑。");
    }catch(e){setMessage(e.message)}finally{setBusy(false);setKey("")}
  }
  return <details className="entry wide" onToggle={e=>{if(e.currentTarget.open&&!busy)request("status");else if(!e.currentTarget.open)setKey("")}}>
    <summary><span>AI 设置</span><small>DeepSeek ›</small></summary>
    <form className="grid max-w-md gap-3 py-4" onSubmit={e=>{e.preventDefault();if(key.trim()&&!busy)request("bind")}}>
      <strong>DeepSeek {ready?(suffix?"· 已绑定（尾号 "+suffix+"）":"· 尚未绑定"):""}</strong>
      {engine&&<p>赛事解析规则 v{engine.version} · {engine.mode==="personal"?"个人额度":engine.mode==="trial"?"今日体验剩余 "+engine.remaining+" 次（每日最多 3 次，全站共享上限）":"体验暂未开放"}</p>}<label>个人 API Key<input className="block w-full rounded border p-2" type="password" autoComplete="off" spellCheck={false} value={key} placeholder="sk-…" onChange={e=>setKey(e.target.value)} required/></label>
      <small>解析费用由这把 Key 所属的 DeepSeek 账户承担。</small>
      <div className="flex gap-4"><button className="text-indigo-700" disabled={busy||!key.trim()}>{suffix?"验证并更换":"验证并绑定"}</button>
      {suffix&&<button type="button" disabled={busy} onClick={()=>{if(confirm("解除当前账号绑定的 DeepSeek Key？"))request("remove")}}>解绑</button>}</div>
      <span role="status">{busy?"正在处理…":message}</span>
    </form>
  </details>
}
