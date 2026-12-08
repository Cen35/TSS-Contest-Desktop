import React, {useEffect, useRef, useState} from "react";
import {Camera, Pencil, UserRound} from "lucide-react";
import {cloud} from "./Cloud.jsx";

async function thumbnail(file) {
  if(file.size>12*1024*1024) throw new Error("请选择 12 MB 以内的图片。");
  const url=URL.createObjectURL(file);
  try {
    const image=new Image();
    image.src=url;
    await image.decode();
    const size=Math.min(image.width,image.height);
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=192;
    const ctx=canvas.getContext("2d");
    ctx.fillStyle="#fff";
    ctx.fillRect(0,0,192,192);
    ctx.drawImage(image,(image.width-size)/2,(image.height-size)/2,size,size,0,0,192,192);
    return canvas.toDataURL("image/jpeg",0.82);
  } finally {URL.revokeObjectURL(url)}
}

export default function Profile({user,children}) {
  const [saved,setSaved]=useState(null),[draft,setDraft]=useState(null);
  const [ready,setReady]=useState(false),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
  const [attempt,retry]=useState(0);
  const version=useRef(0);
  useEffect(()=>{
    let active=true;
    async function read(){
      if(document.hidden||draft)return;
      const generation=++version.current;
      try{
        const {data,error}=await cloud.from("tss_profiles").select("display_name,avatar").eq("user_id",user.id).maybeSingle();
        if(error)throw error;
        if(active&&generation===version.current){setSaved(data);setReady(true);setMessage("")}
      }catch(e){if(active&&generation===version.current){setReady(false);setMessage(e.code==="PGRST205"?"请先在 Supabase 运行个人资料初始化脚本。":"资料读取失败，请重试。")}}
    }
    read();
    document.addEventListener("visibilitychange",read);
    return ()=>{active=false;document.removeEventListener("visibilitychange",read)};
  },[user.id,Boolean(draft),attempt]);
  async function save(e){
    e.preventDefault();
    const name=draft.display_name.trim();
    if(!name){setMessage("请输入用户名。");return}
    setBusy(true);
    try{
      const record={user_id:user.id,display_name:name,avatar:draft.avatar};
      const {error}=await cloud.from("tss_profiles").upsert(record,{onConflict:"user_id"});
      if(error)throw error;
      setSaved(record);setDraft(null);setMessage("");
    }catch(e){setMessage("保存失败，请重试。")}finally{setBusy(false)}
  }
  const shown=draft||saved;
  const avatar=<span className="tss-photo">{shown?.avatar?<img src={shown.avatar} alt="我的头像"/>:<UserRound size={27}/>}</span>;
  return <article className="tss-profile">
    {draft?<form onSubmit={save}>
      <h2>编辑个人资料</h2>
      <div className="tss-photo-row">
        {avatar}
        <div><label className="tss-photo-picker"><Camera size={16}/> 更换头像
          <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={async e=>{
const file=e.target.files[0];e.target.value="";if(!file)return;
        setBusy(true);setMessage("");
        try{const avatar=await thumbnail(file);setDraft(d=>({...d,avatar}))}catch(err){setMessage(err.name==="EncodingError"?"请选择 JPG、PNG 或 WebP 图片。":err.message)}finally{setBusy(false)}
          }}/></label><small>JPG、PNG 或 WebP，最大 12 MB</small></div>
      </div>
      <label className="tss-name-field">用户名<input maxLength={40} required placeholder="输入你的用户名" value={draft.display_name} onChange={e=>setDraft({...draft,display_name:e.target.value})}/></label>
      <div className="tss-profile-actions"><button disabled={busy} type="button" onClick={()=>{setDraft(null);setMessage("")}}>取消</button><button disabled={busy} className="tss-profile-save">{busy?"处理中…":"保存资料"}</button></div>
    </form>:<div className="tss-identity">{avatar}<div><strong>{saved?.display_name||"参赛同学"}</strong><small>{children}</small></div><button disabled={!ready} className="tss-edit-btn" onClick={()=>{setMessage("");setDraft(saved||{display_name:"",avatar:null})}}><Pencil size={15}/>编辑资料</button></div>}
    {message&&<small role="status">{message} {!draft&&<button onClick={()=>retry(n=>n+1)}>重新读取</button>}</small>}
  </article>
}
