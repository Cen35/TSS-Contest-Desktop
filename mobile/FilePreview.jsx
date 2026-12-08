import React,{useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {toMarkdown as slides} from "@mdgate/pptx";
import {toMarkdown as sheet} from "@mdgate/xlsx";

import {convertPdf} from "./pdfMarkdown.mjs";

const media={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp",mp4:"video/mp4",webm:"video/webm",mp3:"audio/mpeg",wav:"audio/wav",pdf:"application/pdf"};

function Reader({name,read,close}){
  const dialog=useRef(null);
  const [view,setView]=useState({}),[pdfText,setPdfText]=useState(false);
  const loader=useRef(read);
  useEffect(()=>{dialog.current.showModal()},[]);
  useEffect(()=>{
    let active=true,url;
    async function load(){
      const file=await loader.current();
      const ext=name.split(".").pop().toLowerCase();

      if(ext==="xlsx"||ext==="pptx")return {text:await (ext==="xlsx"?sheet:slides)(new Uint8Array(await file.arrayBuffer()))};
      if(ext==="pdf"&&pdfText){
        const pages=await convertPdf(file);
        return {text:pages.map(p=>"第 "+p.page+" 页\n"+(p.text||"此页没有可提取的文字。")).join("\n\n")};
      }
      if(media[ext]){
        if(!active)return {};
        url=URL.createObjectURL(file.slice(0,file.size,media[ext]));
        return {url,kind:media[ext].split("/")[0]};
      }
      if(/^(txt|md|markdown|csv|json|log|xml|yaml|yml|html|tsv)$/.test(ext)||file.type.startsWith("text/"))return {text:await file.text()};
      return {error:"此格式暂不支持在 TSS 内预览。",file};
    }
    setView({});
    load().then(v=>{if(active)setView(v)}).catch(e=>{if(active)setView({error:e.message||"文件读取失败。"})});
    return ()=>{active=false;if(url)URL.revokeObjectURL(url)};
  },[name,pdfText]);
  return createPortal(<dialog ref={dialog} className="file-reader" aria-label={"文件预览："+name} onClose={close}>
    <div className="reader-header"><strong>{name}</strong><button autoFocus onClick={()=>dialog.current.close()}>关闭</button></div>
    {/\.pdf$/i.test(name)&&<button className="reader-mode" onClick={()=>setPdfText(!pdfText)}>{pdfText?"查看原页":"阅读文字版"}</button>}
    {view.kind==="image"?<img src={view.url} alt={name}/>:view.kind==="video"?<video src={view.url} controls playsInline/>:view.kind==="audio"?<audio src={view.url} controls/>:view.url?<iframe title={name} src={view.url}/>:view.text!==undefined?<pre>{view.text||"文件内容为空。"}</pre>:<p role="status">{view.error||"正在打开文件…"}</p>}
    {view.file&&<button onClick={()=>{const a=document.createElement("a");a.href=URL.createObjectURL(view.file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}}>保存原文件</button>}
  </dialog>,document.body);
}
export default function FilePreview({name,read,children,disabled}){
  const [open,setOpen]=useState(false);
  const [loading,setLoading]=useState(false),[error,setError]=useState("");
  async function openFile(){
    if(!/\.docx?$/i.test(name)){setOpen(true);return}
    setLoading(true);setError("");
    try{
      const file=await read();
      if(window.tssWord){
        const bytes=new Uint8Array(await file.arrayBuffer());
        window.tssWord.begin(name);
        for(let offset=0;offset<bytes.length;offset+=24576){
          window.tssWord.append(btoa(String.fromCharCode(...bytes.subarray(offset,offset+24576))));
        }
        if(!await window.tssWord.show())throw new Error("系统未能打开这份 Word 原件。");
      }else{
        const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=name;a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),10000);
      }
    }catch(e){setError(e.message||"打开原文件失败，请重试。")}finally{setLoading(false)}
  }
  return <><button type="button" className="filename" aria-label={"打开 "+name} disabled={disabled||loading} onClick={openFile}>{children}</button>{error&&<small role="alert">{error}</small>}{open&&<Reader name={name} read={read} close={()=>setOpen(false)}/>}</>;
}
