import {fixOcrErrors} from "./draftText.mjs";

const headingOnly=/^(?:联系我们|联系方式|赛事概况|赛事简介|比赛介绍)[：:。\s]*$/u;

export function formatTextToArray(text){
  if(Array.isArray(text))return [...new Set(text.flatMap(formatTextToArray))];
  if(typeof text!=="string")return [];
  const units=fixOcrErrors(text).split(/[\r\n；;]+|(?<=。)/u);
  const lines=units.flatMap(unit=>{
    if(unit.length<40)return [unit];
    const separated=unit.replace(/(高教组|高职组|本科组|研究生组|实验[：:]|理论[：:])/gu,"\n$1")
      .replace(/(\d日|\d月)\s*(?=\d{4}年)/gu,"$1\n");
    return separated.split(/[\n，]|,(?!\d{3}(?:\D|$))/u);
  }).map(line=>line.trim()).filter(line=>line&&!headingOnly.test(line));
  return [...new Set(lines)];
}
