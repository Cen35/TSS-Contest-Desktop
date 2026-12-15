const {ipcRenderer}=require('electron')
window.addEventListener('DOMContentLoaded',()=>{
 const key='tss.guide.install'
 const install=process.argv.find(v=>v.startsWith('--tss-install='))||'local'
 function guide(){
 const d=document.createElement('dialog')
 d.style.cssText='margin:auto;width:min(430px,90vw);padding:32px;border:0;border-radius:22px;color:#182033;box-shadow:0 18px 80px #15234533;font:15px/1.8 Microsoft YaHei'
 d.innerHTML='<form method="dialog"><h2 style="font-size:24px;margin-bottom:18px">欢迎使用 TSS</h2><b>01　创建比赛</b><p>在首页添加比赛。本机比赛保存在这台电脑上</p><br><b>02　导入赛事文件</b><p>使用 AI 前先在「我的」登录，展开「AI 设置」查看免费体验额度，再创建云端比赛。打开文件管理，导入规则并核对解析草稿</p><br><b>03　跟进任务</b><p>应用草稿后，在任务页勾选进度，在计分点和注意页核对规则</p><button style="margin-top:24px;background:#06c;color:white;border-radius:12px;padding:9px 24px">知道了</button></form>'
 document.body.append(d);d.onclose=()=>{d.remove();localStorage.setItem(key,install)};d.showModal()
 }
 if(localStorage.getItem(key)!==install)guide()
 const help=document.createElement('button');help.textContent='使用指南';help.style.cssText='color:#06c;font-size:14px;padding:8px';help.onclick=guide
 const timer=setInterval(()=>{const h=document.querySelector('.tss-header');if(h){clearInterval(timer);h.append(help)}},250)
})
const saved=ipcRenderer.sendSync('workspace',null)||[]
for(const {storage_key:k,payload:v} of saved)if(localStorage.getItem(k)===null)localStorage.setItem(k,v)
let warning=null;const cache=new Map()
function flush(){
 let failed=false; const keys=Object.keys(localStorage).filter(k=>k==='contest.catalog'||k.startsWith('tss.applied.')||k.startsWith('tss.workspace.checks.'))
 keys.sort((a,b)=>Number(b==="contest.catalog")-Number(a==="contest.catalog"))
 for(const k of new Set([...keys,...cache.keys()])){
 const v=localStorage.getItem(k)
 if(cache.get(k)!==v){if(ipcRenderer.sendSync("workspace",k,v))cache.set(k,v);else {failed=true;if(!warning&&document.body){const msg=document.createElement("p");msg.setAttribute("role","alert");msg.style.cssText="position:fixed;top:0;background:#fff3cd;padding:12px;z-index:9999";msg.textContent="本机备份未获确认，正在重试";document.body.append(msg);warning=msg}}}
 }
 if(!failed&&warning){warning.remove();warning=null}
}
setInterval(flush,500);window.addEventListener("pagehide",flush)
window.addEventListener('offline',()=>{const b=document.createElement('div');b.textContent='网络已断开，请恢复连接后重试云端操作';b.style.cssText='position:fixed;bottom:25px;left:20%;background:#202632;color:white;padding:12px 20px;border-radius:12px;z-index:9999';document.body.append(b);setTimeout(()=>b.remove(),6000)})


require("electron").contextBridge.exposeInMainWorld("tssOCR",{recognize:bytes=>ipcRenderer.invoke("recognize-image",bytes)})

require("electron").contextBridge.exposeInMainWorld("tssLocal",{run:p=>ipcRenderer.invoke("tss-local",p)})
