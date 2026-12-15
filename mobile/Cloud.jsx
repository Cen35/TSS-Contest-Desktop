import {Recovery} from "./Recovery.jsx";
import DeleteFile from "./DeleteFile.jsx";
import FilePreview from "./FilePreview.jsx";
import React, {useEffect, useState} from "react";
import {isWorkspaceObject,readRules} from "./AppliedPages.jsx";
import FileLabel from "./FileLabel.jsx";
import ParseSource,{SavedRules,groupConvertedFiles} from "./ParseSource.jsx";
import {createClient} from "@supabase/supabase-js";

const sessionKey = "tss.cloud.session";
const activityKey = "tss.cloud.activity";
const idleLimit = 30 * 86400000;
function expired() {
  const last = Number(localStorage.getItem(activityKey));
  return last > 0 && Date.now() - last >= idleLimit;
}
if (expired()) localStorage.removeItem(sessionKey);
const connect=(auth)=>createClient("https://example.supabase.co", "replace-with-publishable-key", {
  auth
});

export const cloud=connect({storageKey:sessionKey,detectSessionInUrl:false});
function resetClient(){return connect({storageKey:"tss.recovery."+crypto.randomUUID(),persistSession:false,autoRefreshToken:false,detectSessionInUrl:false})}
export function SessionBoundary({children}) {
  const [user,setUser] = useState(undefined);
  useEffect(()=>{
    const {data} = cloud.auth.onAuthStateChange((event,session)=>{
      if(event === "SIGNED_IN" && !localStorage.getItem(activityKey)) localStorage.setItem(activityKey,Date.now());
      setUser(session?.user ?? null);
    });
    let lastWrite = 0;
    function activity() {
      if(document.hidden) return;
      if(expired()) {
        localStorage.removeItem(activityKey);
        void cloud.auth.signOut({scope:"local"});
      } else if(Date.now()-lastWrite>1000) {
        lastWrite=Date.now();
        localStorage.setItem(activityKey,lastWrite);
      }
    }
    activity();
    const events=["visibilitychange","pointerdown","keydown"];
    events.forEach(name=>document.addEventListener(name,activity));
    return ()=>{data.subscription.unsubscribe();events.forEach(name=>document.removeEventListener(name,activity))};
  },[]);
  return user===undefined ? <p>正在打开工作区…</p> : children(user);
}

export function Account({user}) {
  const [register,setRegister]=useState(false),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
  const [recover,setRecover]=useState(false),[address,setAddress]=useState("");
  const [verifyEmail,setVerifyEmail]=useState("");
  async function submit(e) {
    e.preventDefault();
    const fields=new FormData(e.currentTarget);
    setBusy(true);setMessage("");
    try {
      if(verifyEmail){const {error}=await cloud.auth.verifyOtp({email:verifyEmail,token:fields.get("code").trim(),type:"email"});if(error)throw error;return}
      const credentials={email:fields.get("email").trim(),password:fields.get("password")};
      const result=user ? await cloud.auth.signOut({scope:"local"}) : register ? await cloud.auth.signUp(credentials) : await cloud.auth.signInWithPassword(credentials);
      if(result.error) throw result.error;
      if(register && !result.data?.session){setVerifyEmail(credentials.email);setMessage("请输入邮件里的验证码。如果收到的是确认链接，点击后回到这里登录。")}
    } catch(err){setMessage(err.code==="invalid_credentials"||err.message==="Invalid login credentials"?"邮箱或密码不正确，可点击「忘记密码」找回。":err.message)} finally{setBusy(false)}
  }
  return <details className="entry wide"><summary><span>账号</span><small>{user ? user.email : "登录 / 注册"} ›</small></summary>{recover&&!user?<Recovery initial={address} create={resetClient} origin={new URL(cloud.supabaseUrl).origin} back={(msg,email)=>{setAddress(email);setRecover(false);setMessage(msg)}}/>:<form className="grid gap-3 p-3" onSubmit={user?async e=>{e.preventDefault();const {error}=await cloud.auth.signOut({scope:"local"});if(error)setMessage(error.message)}:submit}>
    {verifyEmail&&<label>邮箱验证码<input name="code" autoComplete="one-time-code" inputMode="numeric" required className="block w-full rounded border p-2"/></label>}{!user&&!verifyEmail&&<><label>邮箱<input className="block w-full rounded border p-2" name="email" value={address} onChange={e=>setAddress(e.target.value)} type="email" autoComplete="email" required/></label><label>密码<input className="block w-full rounded border p-2" name="password" type="password" autoComplete={register?"new-password":"current-password"} required/></label></>}
    <button className="text-indigo-700" disabled={busy}>{busy?"处理中…":user?"退出此设备":verifyEmail?"确认邮箱":register?"注册":"登录"}</button>
    {!user&&!register&&!verifyEmail&&<button type="button" disabled={busy} style={{color:"#075bb8",padding:6}} onClick={()=>setRecover(true)}>忘记密码？</button>}
    {!user&&<button type="button" onClick={()=>{setRegister(verifyEmail?false:!register);setVerifyEmail("");setMessage("")}}>{verifyEmail?"返回登录":register?"已有账号，去登录":"注册新账号"}</button>}
    {message&&<p role="status">{message}</p>}</form>}</details>
}

export function CloudFiles({owner,contest,apply}) {
  const [items,setItems]=useState([]),[error,setError]=useState(""),[busy,setBusy]=useState(true);
  const bucket=cloud.storage.from("tss-files");
  const prefix=owner+"/"+contest+"/";
  async function refresh(){
    const rows=[];
    const saved=[];
    for(const group of ["source","output"]){
      for(let offset=0;;offset+=100){
        const result=await bucket.list(prefix+group,{limit:100,offset,sortBy:{column:"name",order:"asc"}});
        if(result.error)throw result.error;
        for(const item of result.data){
          if(item.name.startsWith("tss-parse-")){saved.push(prefix+group+"/"+item.name);continue}
          if(!item.id||isWorkspaceObject(item.name)||item.name.startsWith("tss-review-"))continue;
          const encoded=item.name.slice(item.name.indexOf(".")+1);
          let label=item.name;
          try{label=new TextDecoder().decode(Uint8Array.from(atob(encoded.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)))}catch{}
          rows.push({group,label,size:item.metadata?.size,date:item.created_at,path:prefix+group+"/"+item.name});
        }
        if(result.data.length<100)break;
      }
    }
    for(const row of rows){
      row.resultPrefix=prefix+"source/tss-parse-"+row.path.split("/").pop().split(".")[0]+"-";
      row.resultPath=saved.filter(path=>path.startsWith(row.resultPrefix)).sort().pop();
    }
    setItems(await groupConvertedFiles(rows,"source","output",row=>row.label,async row=>{const {data,error}=await bucket.download(row.path);if(error)throw error;return data}));
  }
  async function run(action){
    setBusy(true);setError("");
    try{await action()}catch(e){setError(e.message)}finally{setBusy(false)}
  }
  useEffect(()=>{run(refresh)},[prefix]);
  async function upload(files,group){
    try{for(const file of files){
      const encoded=btoa(String.fromCharCode(...new TextEncoder().encode(file.name))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
      const {error}=await bucket.upload(prefix+group+"/"+crypto.randomUUID()+"."+encoded,file);
      if(error)throw error;
    }}finally{await refresh()}
  }
  return <>{["source","output"].map(group=><section key={group} className="p-3"><h3>{group==="source"?"赛事源文件":"我的产出"}</h3>
    <label className="upload">选择文件<input className="sr-only" type="file" multiple disabled={busy} onChange={e=>{const files=Array.from(e.target.files);e.target.value="";run(()=>upload(files,group))}}/></label>
    {items.filter(i=>i.group===group).map(i=><div className="row file-library-row" key={i.path}><FilePreview name={i.label} disabled={busy} read={async()=>{const {data,error}=await bucket.download(i.path);if(error)throw error;return data}}><FileLabel name={i.label} size={i.size} date={i.date}/></FilePreview>{<SavedRules name={i.label} read={async()=>{const {data,error}=await bucket.download(i.path);if(error)throw error;return data}} apply={doc=>apply(items.find(item=>item.group==="source"&&item.label===doc.source)?.path||i.path,doc)}/>} {group==="source"&&!i.label.endsWith(".解析.json")&&<ParseSource sourceId={i.path} historyDocs={()=>readRules({id:contest,owner})} loadResult={i.resultPath?async()=>{const {data,error}=await bucket.download(i.resultPath);if(error)throw error;return JSON.parse(await data.text())}:null} persistResult={async value=>{const path=i.resultPrefix+Date.now()+"-"+crypto.randomUUID()+".json";const {error}=await bucket.upload(path,new Blob([JSON.stringify(value)],{type:"application/json"}));if(error)throw error;const previous=i.resultPath;i.resultPath=path;if(previous)await bucket.remove([previous])}} apply={doc=>apply(i.path,doc)} name={i.label} read={async()=>{const {data,error}=await bucket.download(i.path);if(error)throw error;return data}} save={file=>upload([file],"source")}/>}<DeleteFile name={i.label} disabled={busy} onDelete={async()=>{const {data,error}=await bucket.remove([i.path]);if(error)throw error;if(!data?.length)throw new Error("云端未确认删除，请检查账号权限后刷新。");await refresh()}}/></div>)}</section>)}{busy&&<p role="status">正在同步…</p>}{error&&<p role="alert">{error}</p>}</>
}
