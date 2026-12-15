(async()=>{
 const params=new URLSearchParams(location.hash.slice(1));
 history.replaceState(null,'',location.pathname);
 const form=document.querySelector('form'),msg=document.getElementById('status'),heading=document.getElementById('title');
 const [a,b,button]=form.elements;
 const invalid='请返回 TSS 的「我的 → 账号 → 忘记密码」，重新申请邮件并打开最新链接。';
 const type=params.get('type');
 if(window.top!==window.self||params.has('error')||!params.get('access_token')){msg.textContent=invalid;return}
 if(type!=='recovery'){
 heading.textContent='返回 TSS';
 msg.textContent=type==='signup'?'邮箱确认已完成，请返回 TSS 登录。':'请返回 TSS 登录。';return
 }
 const headers={apikey:'sb_publishable_GvSbt8aEDAo3saW_S-hGWg_58EXqI-C',Authorization:'Bearer '+params.get('access_token'),'Content-Type':'application/json'};
 const call=(route,opts={})=>fetch('https://iaqiazsomufkrtsuvhro.supabase.co/auth/v1/'+route,{...opts,headers,cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(20000)});
 const network='连接失败，请检查网络后重试。';
 try{
 const check=await call('user');
 if(!check.ok){msg.textContent=check.status>=500?network:invalid;return}
 const user=await check.json();
 heading.textContent='设置新密码';
 msg.textContent='正在为 '+(user.email||'当前账号')+' 重置密码。';
 }catch{msg.textContent='暂时无法验证。'+invalid;return}
 form.hidden=false;
 form.onsubmit=async e=>{
 e.preventDefault();if(button.disabled)return;
 if(a.value!==b.value){msg.textContent='两次输入的密码不一致。';return}
 button.disabled=true;msg.textContent='正在保存…';
 try{
 const r=await call('user',{method:'PUT',body:JSON.stringify({password:a.value})});
 if(!r.ok){
 if([401,403].includes(r.status)){form.reset();form.hidden=true;msg.textContent=invalid;return}
 msg.textContent=r.status===429?'操作频繁，请稍后再试。':r.status>=500?network:'请换一个更强且与旧密码不同的新密码。';return
 }
 form.reset();form.hidden=true;heading.textContent='密码已重置';msg.textContent='请关闭此页，返回 TSS 使用新密码登录。';
 await call('logout?scope=local',{method:'POST'}).catch(()=>{});
 headers.Authorization='';params.delete('access_token');params.delete('refresh_token')
 }catch{msg.textContent=network}finally{button.disabled=false}
 }
})();