import {agent,segments} from "./contestAgent.mjs";
import {markdownRows,supplement} from "./markdownRows.mjs";
import {requestAI} from "./requestAI.mjs";
import DraftEditor from "./DraftEditor.jsx";
import {fix_ocr_errors} from "./supabase/functions/parse-document/fixOcr.mjs";
import {cleanMarkdown} from "./supabase/functions/parse-document/cleanMarkdown.mjs";
import {scoreFields} from "./supabase/functions/parse-document/scoreFields.mjs";
import {toMarkdown as slides} from "@mdgate/pptx";
import {toMarkdown as sheet} from "@mdgate/xlsx";
import {readImageText} from "./readImageText.mjs";
import {classifyRule} from "./classifyRule.mjs";
import React,{useState,useRef,useEffect} from "react";
import {createPortal} from "react-dom";
import {cloud} from "./Cloud.jsx";
import {convertPdf,markdownFile} from "./pdfMarkdown.mjs";

import {wordMarkdown} from "./wordMarkdown.mjs";

function batches(pages){
  const result=[];
  let current=[],length=0;
  for(const page of pages){
    if(current.length&&length+page.text.length>4500){result.push(current);current=[];length=0}
    current.push(page);length+=page.text.length;
  }
  if(current.length)result.push(current);
  return result;
}
async function extract(file){
  const form=new FormData();
  form.append("file",file,file.name);form.append("batch","1");
  const {data,error}=await requestAI(cloud,{body:form});
  if(error){
    let detail;try{detail=await error.context.json()}catch{}
    throw new Error(detail?.message||"无法连接解析服务，请检查函数部署和网络。");
  }
  if(!Array.isArray(data?.items))throw new Error("解析服务没有返回条目。");
  return data;
}
export default function ParseSource({sourceId,historyDocs,name,read,save,apply,initialResult,loadResult,persistResult}){
  const [busy,setBusy]=useState(false),[result,setResult]=useState(initialResult||null),[message,setMessage]=useState("");
  const dialog=useRef(null),trigger=useRef(null),running=useRef(false),cache=useRef(null),partial=useRef(new Map());
  const reviewPage=useRef(null),resume=useRef(new Map());
  const [restoring,setRestoring]=useState(Boolean(loadResult));
  useEffect(()=>{
    if(!loadResult)return;
    let active=true;
    loadResult().then(saved=>{if(active)setResult(saved)}).catch(()=>{if(active)setMessage("读取上次解析失败，请重新打开文件管理重试。")}).finally(()=>{if(active)setRestoring(false)});
    return ()=>{active=false};
  },[]);
  async function remember(value){
    await persistResult(value);
    setResult(value);
  }
  const picture=!!window.tssLocal&&/\.(png|jpe?g|webp|bmp|gif|avif)$/i.test(name);
  const office=/\.(pptx|xlsx|txt|csv|tsv)$/i.test(name);
  const preview=useRef(null),url=useRef(null);
  const [ocr,setOcr]=useState(null),[zoom,setZoom]=useState(false);
  useEffect(()=>()=>{if(url.current)URL.revokeObjectURL(url.current)},[]);
  const stale=picture&&result&&(!result.ocrReviewed||!!result.pendingOCR||(ocr&&result.ocrText!==ocr.text.trim()));
  async function inspect(){
    if(ocr){preview.current.showModal();return}
    await run(async()=>{
      setMessage("正在本机识别图片，请稍候…");
      const file=await read();
      if(result?.pendingOCR||result?.ocrText){
        url.current=URL.createObjectURL(file);
        setOcr({text:result.pendingOCR||result.ocrText});setMessage("已恢复上次核对的文字。");preview.current.showModal();return;
      }
      const bitmap=await createImageBitmap(file).catch(()=>{throw Error("无法读取图片，请改用 PNG 或 JPG")});
      const canvas=document.createElement("canvas"),scale=Math.min(1,4000/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      const ctx=canvas.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
      const png=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
      if(!png||png.size>33554432)throw Error("图片过大，请按表格分段截图");
      const recognized=await window.tssLocal.run({picture:new Uint8Array(await png.arrayBuffer())});
      if(!recognized.text?.trim())throw Error("未识别出文字，请换清晰截图。原草稿已保留。");
      url.current=URL.createObjectURL(file);
      setOcr(recognized);setMessage("");preview.current.showModal();
    });
  }
  function output(){return markdownFile(name,[{page:1,text:ocr.text.trim()}])}
  const pdf=/\.pdf$/i.test(name);
  const word=/\.docx$/i.test(name);
  async function getPages(){
    if(!cache.current && office){
      const original=await read();
      const text=/\.pptx$/i.test(name)?await slides(new Uint8Array(await original.arrayBuffer())):/\.xlsx$/i.test(name)?await sheet(new Uint8Array(await original.arrayBuffer())):await original.text();
      if(!text.trim())throw Error("没有可转换的正文");
      cache.current=[{page:null,text}];
    }
    if(!cache.current && word){
      const text=await wordMarkdown(await read());
      cache.current=text.split(/\r?\n\s*\r?\n/).map(text=>({page:null,text}));
    }
    if(!cache.current)cache.current=await convertPdf(await read(),(n,total)=>setMessage("正在转换第 "+n+" / "+total+" 页"));
    return cache.current;
  }
  async function run(action){
    if(running.current)return;
    running.current=true;setBusy(true);setMessage("");
    try{await action();return true}catch(e){setMessage(e.message||"操作失败，请重试。");return false}finally{running.current=false;setBusy(false)}
  }
  async function direct(text){
    const items=markdownRows(text);
    if(!items.length)throw Error("没有可应用的正文，请检查文字。");
    const doc={source:name,items,pages:[{page:1,text}],...(picture?{ocrReviewed:true,ocrText:text}:{})};
    await apply(doc);
    preview.current?.close();
  }
  async function parse(smart=false){
    let showDraft=false;
    dialog.current.close();
    const ok=await run(async()=>{
      partial.current.clear();
      const {data:{session}}=await cloud.auth.getSession();
      if(!session)throw new Error("请先登录 TSS 。");
      const file=picture?null:await read();
      let pages;
      if(picture)pages=[{page:1,text:ocr.text.trim()}];
      else if(pdf||word)pages=await getPages();
      else if(/^image\//i.test(file.type)||/\.(png|jpe?g|webp|bmp|gif|heic|heif|tiff?|avif)$/i.test(name)){
        setMessage("正在识别图片文字…");
        if(window.tssOCR){
          const bitmap=await createImageBitmap(file).catch(()=>{throw new Error("无法打开图片，请转换为 PNG 或 JPG 后重试")});
          const scale=Math.min(2,4000/Math.max(bitmap.width,bitmap.height));
          const canvas=document.createElement("canvas");
          canvas.width=Math.max(1,Math.round(bitmap.width*scale));
          canvas.height=Math.max(1,Math.round(bitmap.height*scale));
          const ctx=canvas.getContext("2d");
          ctx.fillStyle="white";
          ctx.fillRect(0,0,canvas.width,canvas.height);
          ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
          bitmap.close();
          const png=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
          if(!png)throw new Error("图片转换失败，请尝试较小的截图");
          const text=await window.tssOCR.recognize(new Uint8Array(await png.arrayBuffer()));
          pages=[{page:1,text}];
        }else{
        if(!window.tssWord?.startImageRecognition)throw new Error("请使用新版 TSS 桌面端或手机端识别图片");
        const encoded=await new Promise((resolve,reject)=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result.split(",")[1]);
          reader.onerror=()=>reject(new Error("读取图片失败。"));
          reader.readAsDataURL(file);
        });
        const text=await readImageText(window.tssWord,encoded);
        pages=[{page:1,text}];
        }
      }else{
        let text;
        if(/\.(pptx|xlsx)$/i.test(name)){
          const convert=/\.pptx$/i.test(name)?slides:sheet;
          text=await convert(new Uint8Array(await file.arrayBuffer()));
        }else if(/^text\//i.test(file.type)||/\.(md|markdown|txt|csv|tsv|json|log|xml)$/i.test(name))text=await file.text();
        else throw new Error("此文件暂无法读取。可上传图片、PDF、DOCX、PPTX、XLSX 或文本文件。");
        pages=smart?[{page:null,text}]:text.split(/\r?\n\s*\r?\n/).filter(Boolean).map(text=>({page:null,text}));
      }
      if(smart){
        if(!pages.length||pages.some(p=>!p.text.trim()))throw Error("存在空白页，请先核对原文。");
        const total=segments(pages).length;
        if(!window.confirm("共 "+total+" 批，最多调用 AI "+(total*2)+" 次。重试将复用本页已成功的批次。核验通过将替换此文件已应用的内容和草稿，存在疑点时保留新草稿供核对。继续吗？"))return;
        setMessage("正在读取本场已应用的资料…");
        const prior=await historyDocs();
        const doc=await agent({pages,name,prior,sourceId,cache:resume.current,
          first:text=>extract(new File([text],name+".md",{type:"text/markdown"})),
          review:async body=>{
            const {data,error}=await requestAI(cloud,{body});
            if(error){let msg;try{msg=(await error.context.json()).message}catch{}throw Error(msg||"请检查网络或额度")}
            if(!Array.isArray(data?.items))throw Error("复核结果格式异常");
            return data
          },
          progress:(step,n,total)=>setMessage(step+" · "+n+" / "+total)
        });
        if(!doc.items.length)throw Error("没有可靠条目，原草稿已保留。");
        if(picture){
          doc.ocrReviewed=true;doc.ocrText=ocr.text.trim();
          if(ocr.warnings?.length)doc.issues.push("图片有低置信度文字，请核对数值");
        }
        await remember(doc);
        if(!doc.issues.some(x=>x.startsWith("复核未完成")))resume.current.clear();
        if(doc.issues.length){showDraft=true;setMessage("发现疑点，尚未应用。请核对后手动应用。");return}
        await apply({...doc,source:name});return
      }
      pages=pages.map(p=>({...p,text:fix_ocr_errors(cleanMarkdown(p.text))}));
      const missing=pages.filter(p=>!p.text.trim()).map(p=>p.page);
      if(missing.length)throw new Error("第 "+missing.join("、")+" 页没有可读文字，请先 OCR。");
      const chunks=batches(pages);
      if(!chunks.length)throw new Error("没有读取到正文。");
      const items=[];let unverified=0;
      for(const [index,chunk] of chunks.entries()){
        setMessage("正在核对第 "+(index+1)+" / "+chunks.length+" 批");
        let data=partial.current.get(index);
        if(!data){
          const content=chunk.map(p=>p.page?"## 原件第 "+p.page+" 页\n\n"+p.text:p.text).join("\n\n");
          data=await extract(new File([content],name+".md",{type:"text/markdown"}));
          partial.current.set(index,data);
        }
        unverified+=data.unverified||0;
        for(const original of data.items){
          const item=classifyRule(original);
          const matches=chunk.filter(p=>p.text.includes(item.quote));
          if(!matches.length){unverified++;continue}
          for(const p of matches){if(!items.some(i=>i.quote===item.quote&&i.page===p.page&&i.category===item.category&&JSON.stringify(scoreFields(i))===JSON.stringify(scoreFields(item))))items.push({...item,page:p.page})}
        }
      }
      
      if(picture||/\.md$/i.test(name))supplement(items,pages[0].text);
      if(!items.length){partial.current.clear();throw Error("未找到可核对的条目，请检查原文清晰度或更换文件重试。已有草稿保持不变")} await remember({items,unverified,pages,...(picture?{ocrReviewed:true,ocrText:ocr.text.trim()}:{})});setMessage("已生成 "+items.length+" 条草稿，请核对后应用");
    });
    if(ok&&(smart?showDraft:picture))requestAnimationFrame(()=>reviewPage.current?.showModal());
  }
  async function reviewMissing(){
    await run(async()=>{
      const chunks=batches(result.pages.map(p=>({...p,text:fix_ocr_errors(cleanMarkdown(p.text))})));
      let previous=result;
      for(let index=result.reviewed||0;index<chunks.length;index++){
        const chunk=chunks[index];
        setMessage("正在复核遗漏 "+(index+1)+" / "+chunks.length);
        const sources=chunk.map(p=>({...p,source:name}));
        const applied=result.items.filter(item=>chunk.some(p=>p.page===item.page&&p.text.includes(item.quote))).map(i=>({category:i.category,phase:i.phase,topic:i.topic,quote:i.quote}));
        const {data,error}=await requestAI(cloud,{body:{
          action:"review",sources,applied,question:"逐段对照本批原件和首轮条目，特别检查未提取的条件、括号、例外、评分表每个维度和等级。仅返回遗漏的有据条目，补充完整连续引文与所属分类、阶段、主题。"
        }});
        if(error){let detail;try{detail=await error.context.json()}catch{}throw new Error(detail?.message||"复核失败，请重试。")}
        if(!Array.isArray(data?.items))throw new Error("解析服务未返回复核条目。");
        {
          const items=[...previous.items];
          for(const original of data.items){
          const item=classifyRule(original);
            if(item.source!==name||typeof item.quote!=="string"||!item.quote.trim()||!sources.some(p=>p.page===item.page&&p.text.includes(item.quote)))continue;
            if(!items.some(i=>i.category===item.category&&i.page===item.page&&i.quote===item.quote&&JSON.stringify(scoreFields(i))===JSON.stringify(scoreFields(item))))items.push(item);
          }
          previous={...previous,items,reviewed:index+1,added:(previous.added||0)+items.length-previous.items.length,reviewComplete:index+1===chunks.length};
          await remember(previous);
        }
      }
      setMessage("本轮复核已结束，请展开条目核对分类和原文。");
    });
  }
  return <div className="parse-control"><button type="button" ref={trigger} disabled={busy||restoring} onClick={()=>picture?inspect():dialog.current.showModal()}>AI 解析</button>
    {apply&&/\.(md|markdown)$/i.test(name)&&<button disabled={busy||restoring} onClick={()=>run(async()=>direct((await (await read()).text()).trim()))}>直接应用 Markdown</button>}
    {picture&&<><button type="button" disabled={busy||restoring} onClick={inspect}>转 Markdown</button>
    {createPortal(<dialog ref={preview} className="ocr-check" aria-label="核对图片文字" onCancel={e=>{if(busy)e.preventDefault()}}>
    {ocr&&<div className="ocr-inner">
      <header><h2>核对图片文字</h2><button type="button" disabled={busy} onClick={()=>preview.current.close()}>关闭</button></header>
      <p>{ocr.grouped?"已按版面推测赛段，请核对公式所属赛段。":"请核对表格顺序和换行。"}重点检查人名、日期、百分比和分值。{ocr.warnings?.length>0&&"有 "+ocr.warnings.length+" 处识别把握较低。"}</p>
      <div className="ocr-columns">
        <div><button type="button" onClick={()=>setZoom(!zoom)}>{zoom?"适应宽度":"放大原图"}</button><div className="ocr-image"><img alt="赛事原件" src={url.current} style={{width:zoom?"200%":"100%",maxWidth:"none"}}/></div></div>
        <div><label htmlFor="ocr-edit">识别结果 · 可直接修改</label><textarea id="ocr-edit" disabled={busy} value={ocr.text} onChange={e=>setOcr({...ocr,text:e.target.value})}/></div>
      </div>
      <p role="status">{message||"下载到电脑无需登录，也不会消耗 AI 额度。保存到赛事源文件时沿用本场比赛的存储方式。"}</p>
      <p>直接应用会按行归类，保留全文，替换本文件已应用的内容。不会消耗 AI 额度或改写 AI 草稿。</p>
      <footer style={{flexWrap:"wrap"}}>
        <button type="button" disabled={busy||!ocr.text.trim()} onClick={()=>{const file=output(),a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}}>下载 .md</button>
        <button type="button" disabled={busy||!ocr.text.trim()} onClick={()=>run(async()=>{const text=ocr.text.trim();
          await save(output(),"conversion");
          if(result?.ocrText!==text||result?.pendingOCR){
            try{await remember({...result,items:result?.items||[],pendingOCR:text,onlyText:!result||result.onlyText===true})}
            catch{throw Error("Markdown 已保存，但未能关联原图。请直接打开新保存的 Markdown 解析。")}
          }
          setMessage("Markdown 已保存。点击「AI 解析」生成新草稿，或直接应用原文。")})}>保存 Markdown</button>
        <button type="button" disabled={busy||!ocr.text.trim()} onClick={()=>{preview.current.close();dialog.current.showModal()}}>AI 解析</button>
        {apply&&<button type="button" disabled={busy||!ocr.text.trim()} onClick={()=>run(()=>direct(ocr.text.trim()))}>直接应用 Markdown</button>}
      </footer>
    </div>}</dialog>,document.body)}</>}
    {(pdf||word||office)&&<button type="button" disabled={busy} onClick={()=>run(async()=>{const pages=await getPages();await save(markdownFile(name,pages),"conversion");setMessage("Markdown 已保存到赛事源文件。")})}>转 Markdown</button>}
    {createPortal(<dialog ref={dialog} aria-label="确认解析文件" className="tss-parse-dialog" onClose={()=>trigger.current?.focus()}>
      <h2>解析这份文件？</h2><p>{name}</p><p>将分批发送给 DeepSeek，已绑定时使用个人 Key 计费，否则使用体验额度。仅生成草稿每批调用一次。智能模式每批提取和复核各一次，失败也可能计次。</p>
      <div><button type="button" autoFocus onClick={()=>dialog.current.close()}>取消</button><button type="button" onClick={()=>parse()}>仅生成草稿</button>{apply&&<button type="button" onClick={()=>parse(true)}>智能解析并应用</button>}</div>
    </dialog>,document.body)}
    {result&&!result.onlyText&&<><button type="button" disabled={busy} onClick={()=>{setMessage("");reviewPage.current.showModal()}}>{stale?"查看旧草稿":"核对解析草稿"}（{result.items.length}）</button>
    {createPortal(<dialog className="review-page font-sans" ref={reviewPage} aria-label="核对解析草稿" onCancel={e=>{if(busy)e.preventDefault()}}>
      <div className="review-layout">
        <div className="review-heading"><button type="button" disabled={busy} onClick={()=>reviewPage.current.close()}>‹ 返回</button><h2>核对解析草稿</h2><p>{name}</p></div>
        <div className="review-scroll">{!!result.issues?.length&&<div role="alert" style={{padding:20,margin:16,background:"#fff4da",borderRadius:14}}><strong>智能复核提醒</strong>{result.issues.map((x,i)=><p key={i} style={{overflowWrap:"anywhere",marginTop:8}}>{x}</p>)}</div>}{stale?<section role="alert" style={{margin:"16px 24px",padding:20,background:"#fff6df",borderRadius:14}}>
          <strong>旧草稿尚未更新</strong>
          <p>{result.pendingOCR?"已保存校对后的 Markdown。":"图片文字与旧草稿尚未核对。"}重新解析成功后才会替换旧条目，请先自行备份需要保留的修改。</p>
          <button disabled={busy} style={{color:"#065dcc"}} onClick={()=>{reviewPage.current.close();inspect()}}>核对文字并重新解析 ›</button>
        </section>:null}<DraftEditor key={result.ocrText} items={result.items} busy={busy} save={items=>run(()=>remember({...result,items,manuallyReviewed:true}))}/>
          <div className="review-meta">{result.unverified>0&&<p>{result.unverified} 条未通过原文核对。</p>}
          {stale?null:result.reviewComplete?<p>已复核全部批次，新增 {result.added||0} 条。</p>:<button disabled={busy} onClick={reviewMissing}>{result.reviewed?"继续复核遗漏":"逐批复核遗漏"}</button>}</div>
        </div>
        <footer className="review-actions">{message&&<small role="status">{message}</small>}<div>
          <button disabled={busy||stale} onClick={()=>run(async()=>{await save(new File([JSON.stringify({source:name,...result,pendingOCR:undefined},null,2)],name+".解析.json",{type:"application/json"}));setMessage("已保存解析文件。")})}>保存解析文件</button>
          {apply&&<button disabled={busy||stale||(!result.items.length&&!result.manuallyReviewed)} onClick={()=>run(async()=>{await apply({source:name,...result});setMessage("已应用到本场比赛。")})}>应用到本场比赛</button>}
        </div></footer>
      </div>
    </dialog>,document.body)}</>}
    {message&&<small role="status">{message}</small>}</div>
}
export function SavedRules({read,apply,name}){
  const [message,setMessage]=useState(""),[busy,setBusy]=useState(false);
  if(!apply||!name.endsWith(".解析.json"))return null;
  return <div><button type="button" disabled={busy} onClick={async()=>{
    setBusy(true);try{
      const doc=JSON.parse(await (await read()).text());
      if(typeof doc.source!=="string"||!Array.isArray(doc.items)||!doc.items.length||doc.items.some(i=>!i||typeof i.category!=="string"||typeof i.quote!=="string"))throw new Error("无法读取已保存的解析条目。");
      await apply(doc);
    }catch(e){setMessage(e.message)}finally{setBusy(false)}
  }}>应用已存解析</button><small role="status">{message}</small></div>
}
export async function groupConvertedFiles(rows, sourceGroup, outputGroup, nameOf, read) {
  const inputs = rows.filter(row => row.group === sourceGroup && /\.(pdf|docx)$/i.test(nameOf(row)));
  for (const row of rows) {
    const name = nameOf(row);
    if (row.group !== outputGroup || !/\.md$/i.test(name)) continue;
    const matches = inputs.filter(input => nameOf(input).replace(/\.(pdf|docx)$/i, ".md") === name);
    if (!matches.length) continue;
    try {
      const text = await (await read(row)).text();
      for (const input of matches) {
        const original = await read(input);
        const pages = /\.pdf$/i.test(nameOf(input))
          ? await convertPdf(original)
          : (await wordMarkdown(original)).split(/\r?\n\s*\r?\n/).map(text => ({page:null,text}));
        if (await markdownFile(nameOf(input), pages).text() === text) {
          row.group = sourceGroup;
          break;
        }
      }
    } catch { /* Keep the uploaded work in place if its origin cannot be verified. */ }
  }
  return rows;
}


