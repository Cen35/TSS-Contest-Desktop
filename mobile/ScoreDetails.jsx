import React from "react";
import {scoringPage} from "./scoringPage.mjs";

const fields={type:"赛项",format:"形式",questions:"题型",count:"题量",duration:"时长",total:"总分",team:"组队"};
const panel="rounded-2xl bg-white p-4";
function Metric({label,value}){
  return <div className="grid min-h-[60px] grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
    <dt className="text-xs text-gray-500">{label}</dt>
    <dd className={"min-w-0 text-right font-bold text-gray-900 "+(value.length>8?"text-xs":"text-sm")}>
      {value.split("、").map((word,i)=><span className="inline-block max-w-full break-words" key={i}>{i>0?"、":""}{word}</span>)}
    </dd></div>;
}
export default function ScoreDetails({items,contest}){
  const data=scoringPage(items,contest);
  if(!Object.values(data).some(rows=>rows.length))return <p>暂无计分资料。</p>;
  return <div className="score-page space-y-4">
    {data.exam_info.map((r,i)=><section key={i} className={panel}><h2>{r.scope||"考试信息"}</h2>
      <dl className="grid auto-rows-fr grid-cols-2 gap-2">{Object.entries(fields).filter(([k])=>r[k]).map(([k,label])=><Metric key={k} label={label} value={r[k]}/>)}</dl></section>)}
    {data.scoring.map((r,i)=><article key={i} className="rounded-2xl bg-blue-50 p-4 text-center"><small className="text-blue-700">{[r.scope,r.title].filter(Boolean).join(" · ")}</small><p className="mt-2 break-words text-lg font-bold leading-relaxed text-blue-900">{r.detail}</p></article>)}
    {data.conflicts.length>0&&<section className={panel}><p className="mb-2 rounded-lg bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-900">⚠️ 原文存在矛盾公式，请以官方文件为准</p>
      {data.conflicts.map((rows,i)=><div key={i}>{rows[0].scope&&<small>{rows[0].scope}</small>}<ul className="divide-y divide-gray-100">{rows.map(r=><li key={r.detail} className="py-2 text-sm">{r.detail}</li>)}</ul></div>)}</section>}
    {!!data.bonus_policy.length&&<section className={panel}><h2>加分政策</h2><ul className="divide-y divide-gray-100">{data.bonus_policy.map((r,i)=><li key={i} className="py-3">{r.scope&&<small>{r.scope}</small>}<div className="flex justify-between gap-3"><b>{r.cert}</b><strong className="text-blue-700">{r.points}</strong></div>{[r.limit,r.conditions].filter(Boolean).flatMap(v=>v.split(/[；;。\n]+/)).filter(Boolean).map((v,j)=><p key={j} className="mt-1 text-sm text-gray-600">{v}</p>)}</li>)}</ul></section>}
    {!!data.other.length&&<section className={panel}><h2>评分说明</h2><ul className="divide-y divide-gray-100">{data.other.map(({text,scope},i)=><li key={i} className="py-3 text-[15px] leading-relaxed">{scope&&<small className="block text-gray-500">{scope}</small>}{text}</li>)}</ul></section>}
  </div>;
}
