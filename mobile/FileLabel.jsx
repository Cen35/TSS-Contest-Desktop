import React from "react";

export default function FileLabel({name,size,date}){
  const ext=name.includes(".")?name.split(".").pop().toUpperCase():"";
  const type=/^(XLSX?|CSV)$/.test(ext)?"sheet":/^PPTX?$/.test(ext)?"slides":ext==="PDF"?"pdf":/^DOCX?$/.test(ext)?"word":"other";
  const mark={sheet:"X",slides:"P",word:"W",pdf:"PDF",other:ext.slice(0,4)||"FILE"}[type];
  const stamp=date?new Date(date):null;
  const meta=[];
  if(stamp&&Number.isFinite(stamp.getTime()))meta.push(stamp.toLocaleDateString("zh-CN"));
  if(Number.isFinite(size)){
    const unit=size>=1048576?1048576:size>=1024?1024:1;
    meta.push(Number((size/unit).toFixed(2))+" "+(unit===1048576?"MB":unit===1024?"KB":"B"));
  }
  return <><span aria-hidden="true" className={"file-glyph "+type}>{mark}</span><span className="file-caption"><strong>{name}</strong>{meta.length>0&&<small>{meta.join(" · ")}</small>}</span></>;
}
