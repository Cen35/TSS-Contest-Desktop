const {execFile}=require('node:child_process')
const path=require('node:path')
const {createHash}=require('node:crypto')
module.exports=(win,app)=>{
 let busy=false
 require('electron').ipcMain.handle('tss-local',async(e,p)=>{
  if(e.senderFrame!==win.webContents.mainFrame||!e.senderFrame.url.startsWith('file:'))throw Error('访问被拒绝')
  if(busy)throw Error('本地模型正在处理，请稍后再试')
  let req
  if(p.picture instanceof Uint8Array && p.picture.length && p.picture.length<=33554432) req={picture:Buffer.from(p.picture).toString("base64")}
  else if(p.audio instanceof Uint8Array && p.audio.length<=2000000 && p.audio.length>3200)
   req={audio:Buffer.from(p.audio).toString('base64')}
  else if(typeof p.query==='string'&&p.query.trim()&&p.query.length<=6000&&typeof p.scope==='string'&&Array.isArray(p.lines)&&p.lines.length<=600&&p.lines.length&&p.lines.every(x=>typeof x==='string'&&x.length<=400))
   req={scope:createHash('sha256').update(p.scope).digest('hex'),query:p.query,lines:p.lines}
  else throw Error('录音太短或资料超出限制')
  busy=true
  try{
   const exe=path.join(process.resourcesPath,'localai','localai.exe')
   return await new Promise((resolve,reject)=>{
    const child=execFile(exe,[path.join(app.getPath('userData'),'bge-v1.sqlite')],{maxBuffer:8388608,timeout:120000,windowsHide:true},(err,out)=>{
     if(err)return reject(Error(err.killed?'模型处理超时，请减少资料后重试':'本地模型启动或处理失败，请确认安装完整'))
     try{resolve(JSON.parse(out))}catch{reject(Error('本地模型未返回结果'))}
    })
    child.stdin.on('error',()=>reject(Error('模型输入失败，请重试')))
    child.stdin.end(JSON.stringify(req))
   })
  }finally{busy=false}
 })
}
