import React from "react";

function points(text) {
  const lines=[];
  let line="", quoted=false;
  const flush=()=>{if(line.trim())lines.push(line.trim());line=""};
  for(const c of text){
    if(!quoted && /[①-⑩]/.test(c))flush();
    if(c==="“")quoted=true;
    line+=c;
    if(c==="”")quoted=false;
    if(!quoted && /[。；;]/.test(c))flush();
  }
  flush();
  return lines;
}
export default function Readable({text}){
  const groups=text.split(/(?=【(?!依据))/u).filter(Boolean);
  return groups.map((group,i)=>{
    const heading=group.match(/^【(?!依据)([^】]+)】/);
    let body=heading?group.slice(heading[0].length):group;
    const sources=[];
    body=body.replace(/【依据[｜|]([^】]+)】/g,(_,s)=>{sources.push(s);return ""})
      .replace(/依据：[《][^。]*。/g,s=>{sources.push(s.slice(3,-1));return ""})
      .replace(/《(指南|实施方案|参赛手册)》([^。：“”]{0,25})：(?=“)/g,(_,doc,loc)=>{sources.push("《"+doc+"》"+loc);return ""});
    return <div className="reading-group" key={i}>{heading&&<strong>{heading[1]}</strong>}<ul>{points(body).map((line,j)=><li key={j}>{line}</li>)}</ul>{sources.length>0&&<footer>依据 · {[...new Set(sources)].join("；")}</footer>}</div>
  });
}

