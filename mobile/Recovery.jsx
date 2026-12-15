import React,{useState,useRef,useEffect} from "react";

export function recoveryInput(email,value,origin){
 const code=value.trim();
 if(/^\d{4,10}$/.test(code))return {email,token:code,type:"recovery"};
 let url;
 try{url=new URL(code)}catch{}
 if(url?.origin===origin&&url.pathname==="/auth/v1/verify"&&url.searchParams.get("type")==="recovery"&&url.searchParams.get("token")){
   return {token_hash:url.searchParams.get("token"),type:"recovery"}
 }
 throw Error("请输入邮件中的数字验证码，或复制未打开的重置链接。");
}
export function Recovery({initial,create,origin,back}){
 const [email,setEmail]=useState(initial),[step,setStep]=useState(0),[busy,setBusy]=useState(false),[note,setNote]=useState(""),[seconds,setSeconds]=useState(0);
 const client=useRef(null);
 useEffect(()=>{if(seconds){const id=setTimeout(()=>setSeconds(seconds-1),1000);return ()=>clearTimeout(id)}},[seconds]);
 async function submit(e){
   e.preventDefault();
   if(busy)return;
   const fields=new FormData(e.currentTarget);
   const send=!step||e.nativeEvent.submitter?.value==="resend";
   setBusy(true);setNote("");
   try{
     const auth=(client.current??=create()).auth;
     if(send){
       if(seconds)return;
       const {error}=await auth.resetPasswordForEmail(email.trim());
       if(error)throw error;
       setSeconds(60);setStep(1);setNote("如果该邮箱已注册，请查收重置邮件，也请检查垃圾箱。");return
     }
     const password=fields.get("new");
     if(password!==fields.get("repeat")){setNote("两次输入的新密码不一致。");return}
     if(step===1){
       let args;
       try{args=recoveryInput(email.trim(),fields.get("otp"),origin)}catch(err){setNote(err.message);return}
       const {data,error}=await auth.verifyOtp(args);
       if(error)throw error;
       if(!data?.session||data.user?.email?.toLowerCase()!==email.trim().toLowerCase()){
         client.current=null;setNote("验证失败，请核对注册邮箱和最新邮件。");return
       }
       setStep(2)
     }
     const {error}=await auth.updateUser({password});
     if(error)throw error;
     client.current=null;
     await auth.signOut({scope:"local"}).catch(()=>{});
     back("密码已重置，请使用新密码登录。",email)
   }catch(err){
     if(err.status===429){setSeconds(60);setNote("请求过于频繁，请稍后再试。")}
     else if(err.name==="AuthRetryableFetchError"||err.status>=500)setNote("暂时无法连接账号服务，请稍后重试。")
     else if(err.code==="same_password"||err.code==="weak_password")setNote("请设置与旧密码不同、强度更高的新密码。")
     else setNote(send?"重置邮件发送失败，请稍后再试。":step===1?"验证码或链接无效或已过期，请重新获取。":"重置失败，请检查密码要求或返回登录后重新验证。")
   }finally{setBusy(false)}
 }
 const cls="block w-full rounded border p-2";
 return <form onSubmit={submit} className="grid gap-3 p-3" style={{minWidth:0,padding:20,gap:14}}>
 <strong>找回密码</strong>
 <label>注册邮箱<input className={cls} required type="email" autoComplete="email" value={email} disabled={!!step||busy} onChange={e=>setEmail(e.target.value)}/></label>
 {step===1&&<label>邮箱验证码<input name="otp" className={cls} required autoComplete="one-time-code" placeholder="输入验证码，或粘贴重置链接"/><small>仅收到链接时，请右键复制邮件中的重置链接，不要先打开。请勿转发给他人。</small></label>}
 {step>0&&<><label>新密码<input className={cls} name="new" required type="password" minLength={8} placeholder="至少 8 位" autoComplete="new-password"/></label>
 <label>确认新密码<input className={cls} name="repeat" required type="password" minLength={8} autoComplete="new-password"/></label></>}
 {note&&<p role="status">{note}</p>}
 <button disabled={busy} style={{color:"white",background:"#0665ca",padding:10,borderRadius:10}}>{busy?"处理中…":step?"重置密码":"发送验证码"}</button>
 {step===1&&<button formNoValidate value="resend" disabled={busy||seconds>0}>{seconds?seconds+" 秒后可重新发送":"重新发送"}</button>}
 <button type="button" disabled={busy} onClick={()=>back("",email)}>返回登录</button>
 </form>
}
