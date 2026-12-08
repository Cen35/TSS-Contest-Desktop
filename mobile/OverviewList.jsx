import React from "react";
import {formatTextToArray} from "./overviewText.mjs";

export default function OverviewList({value}){
  const lines=formatTextToArray(value);
  if(!lines.length)return null;
  return <ul className="overview-lines list-disc space-y-2 pl-5 marker:text-slate-400">{lines.map(line=><li key={line} className="break-words text-[15px] leading-relaxed text-slate-800">{line}</li>)}</ul>;
}
