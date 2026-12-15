const {app,BrowserWindow,shell}=require("electron");
const path=require("node:path");
app.setPath("userData",process.argv.includes("--smoke-test")?require("node:fs").mkdtempSync(path.join(app.getPath("temp"),"tss-test-")):path.join(app.getPath("appData"),"TSS"));
app.whenReady().then(async()=>{
const db=new (require('node:sqlite').DatabaseSync)(path.join(app.getPath('userData'),'workspace.sqlite'))
const tables=['contests','rules','progress']
for(const t of tables)db.exec('CREATE TABLE IF NOT EXISTS '+t+' (storage_key TEXT PRIMARY KEY, payload TEXT NOT NULL)')
const write=require('./relational.cjs')(db)
require('electron').ipcMain.on('workspace',(e,k,v)=>{

 if(e.senderFrame!==e.sender.mainFrame||!e.senderFrame.url.startsWith('file:')){e.returnValue=null;return}
 if(k===null){e.returnValue=tables.flatMap(t=>db.prepare('SELECT * FROM '+t).all());return}
 const t=k==='contest.catalog'?'contests':k.startsWith('tss.applied.')?'rules':k.startsWith('tss.workspace.checks.')?'progress':null
 if(!t){e.returnValue=null;return}
 try{write(t,k,v);e.returnValue=true}catch{e.returnValue=false}

})

  const test=process.argv.includes("--smoke-test");
  const win=new BrowserWindow({icon:path.join(__dirname,"tss.ico"),width:1100,height:820,minWidth:390,minHeight:540,show:!test,autoHideMenuBar:true,webPreferences:{additionalArguments:["--tss-install="+(()=>{try{return require('node:fs').statSync(path.join(process.resourcesPath,'install.stamp')).mtimeMs}catch{return app.getVersion()}})()],preload:path.join(__dirname,"preload.cjs"),sandbox:true,contextIsolation:true,nodeIntegration:false}});
  require("electron").ipcMain.handle("recognize-image", async (event,bytes)=>{
    if(event.senderFrame!==win.webContents.mainFrame || !event.senderFrame.url.startsWith("file:")) throw Error("无法读取图片")
    return require("./ocr.cjs")(bytes)
  })
  win.webContents.setWindowOpenHandler(({url})=>{
    if(/^https?:\/\//i.test(url))shell.openExternal(url);
    return {action:"deny"};
  });
  win.webContents.on("will-navigate",(event,url)=>{
    event.preventDefault();
    if(/^https?:\/\//i.test(url))shell.openExternal(url);
  });
  require("./local.cjs")(win,app)
  await win.loadFile("index.html");
  if(test){
    await new Promise(resolve=>setTimeout(resolve,2000));
    const ok=await win.webContents.executeJavaScript(`(()=>{
      localStorage.setItem("tss.smoke","ok");
      const valid=localStorage.getItem("tss.smoke")==="ok";
      localStorage.removeItem("tss.smoke");
      return valid && !!document.querySelector("dialog[open]") && document.body.innerText.includes("添加第一场比赛") && !document.body.innerText.includes("三创赛") && document.body.innerText.includes("任务");
    })()`);
    if(process.env.TSS_PREVIEW)require("fs").writeFileSync(process.env.TSS_PREVIEW,(await win.webContents.capturePage()).toPNG());
    app.exit(ok?0:2);
  }
}).catch(()=>app.exit(3));
app.on("window-all-closed",()=>app.quit());
