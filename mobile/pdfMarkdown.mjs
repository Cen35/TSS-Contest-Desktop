import {cleanMarkdown} from "./supabase/functions/parse-document/cleanMarkdown.mjs";
import {PDFDocument} from "pdf-lib";
import {toMarkdown} from "@mdgate/pdf";

export async function convertPdf(file,onProgress=()=>{}){
  if(file.size>10*1024*1024)throw new Error("请选择 10 MB 以内的 PDF。");
  const pdf=await PDFDocument.load(await file.arrayBuffer());
  const pages=[];
  for(const [i] of pdf.getPages().entries()){
    onProgress(i+1,pdf.getPageCount());
    const single=await PDFDocument.create();
    const [page]=await single.copyPages(pdf,[i]);
    single.addPage(page);
    // Plain PDF objects also work with converters lacking object-stream support.
    const bytes=await single.save({useObjectStreams:false});
    const text=cleanMarkdown(await toMarkdown(bytes,{path:"page.pdf"})).trim();
    pages.push({page:i+1,text});
    await new Promise(resolve=>setTimeout(resolve,0));
  }
  return pages;
}
export function markdownFile(name,pages){
  const content=pages.map(p=>p.page==null?p.text:"## 原件第 "+p.page+" 页\n\n"+(p.text||"【此页未提取到文字，需对照原件】")).join("\n\n");
  return new File([content],name.replace(/\.(?:pdf|docx)$/i,"")+".md",{type:"text/markdown;charset=utf-8"});
}
