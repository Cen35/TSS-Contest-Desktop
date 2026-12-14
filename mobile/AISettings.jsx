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
      setSuffix(data.suffix);
      setReady(true);
      const status=await cloud.functions.invoke("parse-document",{body:{action:"engine-status"}});
      setEngine(status.data?.version ? status.data : null);
      if(action==="bind")setMessage(data.available?"已验证并绑定。":"已绑定。当前余额不足，充值后可用于解析。");
      if(action==="remove")setMessage("已解绑。");
    }catch(e){setMessage(e.message)}finally{setBusy(false);setKey("")}
  }
  return <details className="entry wide" onToggle={e=>{if(e.currentTarget.open&&!busy)request("status");else if(!e.currentTarget.open)setKey("")}}>
    <summary><span>AI 设置</span><small>体验额度与个人密钥 ›</small></summary>
    <form className="grid max-w-md gap-3 py-4" onSubmit={e=>{e.preventDefault();if(key.trim()&&!busy)request("bind")}}>
      <strong>DeepSeek {ready?(suffix?"· 已绑定（尾号 "+suffix+"）":"· 未绑定个人密钥"):""}</strong>
      {ready&&!engine&&!busy&&<p>暂时无法查询额度，请重新展开 AI 设置重试</p>}{engine&&<p>赛事解析规则 v{engine.version} · {engine.mode==="personal"?"个人额度":engine.mode==="trial"?"今日免费体验剩余 "+engine.remaining+" 次（每人每天最多 3 次，全站每天共 30 次）":"体验暂未开放"}</p>}<label>个人 API Key（可选）<input className="block w-full rounded border p-2" type="password" autoComplete="off" spellCheck={false} value={key} placeholder="sk-…" onChange={e=>setKey(e.target.value)} required/></label>
      <small>绑定后优先使用个人密钥，费用由对应的 DeepSeek 账户承担。</small>
      <div className="flex gap-4"><button className="text-indigo-700" disabled={busy||!key.trim()}>{suffix?"验证并更换":"验证并绑定"}</button>
      {suffix&&<button type="button" disabled={busy} onClick={()=>{if(confirm("解除当前账号绑定的 DeepSeek Key？"))request("remove")}}>解绑</button>}</div>
      <span role="status">{busy?"正在处理…":message}</span>
    </form>
  </details>
}
