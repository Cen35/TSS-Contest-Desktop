import {cleanText} from "./cleanText.mjs";

export const submissionPattern=/命名|格式|文件以|字数|页数|时长|排版|(?:需|须|应|要)(?:要)?(?:包含|含有|包括|有|注明|列明|填写).{0,40}(?:信息|要素|内容)|(?:作品|材料|报告)中.{0,8}(?:包含|包括|要有)|(?:不得|不应|不能|不宜|不超过|限).{0,8}\d+\s*(?:字|页|分钟|秒)/u;
export const riskPattern=/禁|不得|不能|不可|切勿|避免|务必|仅限|不允许|无效|扣分|不计|取消|淘汰|违规|作弊|抄袭|刷单|一稿多投|否则|逾期|不予|失格|作废|不受理/u;

export function cleanSubmission(text){
  const value=cleanText(text).replace(/(?:^|[，,；;。])\s*(?:(?:本次)?(?:竞赛|比赛|大赛|作品))?(?:将)?(?:由)?(?:专家(?:组)?|评委(?:会)?)(?=[^，,；;。]*(?:评定|打分|评分|评审))[^，,；;。]*/gu,"");
  let depth=0,result="";
  for(const char of value){
    if(/[（(]/u.test(char))depth++;
    if(/[）)]/u.test(char)){if(!depth)continue;depth--}
    result+=char;
  }
  return result.trim().replace(/^（([^（）]*)）$/u,"$1").replace(/^[，,；;。]+|[，,；;。]+$/gu,"").trim();
}

export function submissionSource(refs,contest){
  const labels=new Map();
  for(const ref of refs){
    const page=ref.match(/(?:第\s*(\d+)\s*页|\bP\s*(\d+))/iu);
    const file=ref.split(/[\\/]/u).pop().split(/\.(?:pdf|md|docx?|txt)\b| · 第 /iu)[0];
    const type=file.match(/通知|指南|规程|章程|细则|手册/u)?.[0];
    const title=contest&&file.includes(contest)&&type?contest+type:file.replace(/[《》【】]/gu,"").slice(0,14);
    if(!labels.has(title))labels.set(title,new Set());
    if(page)labels.get(title).add("P"+(page[1]||page[2]));
  }
  return [...labels].map(([name,pages])=>"《"+name+"》"+(pages.size?" "+[...pages].join("、"):"")).join("；");
}

export function extractSubmission(rule){
  if(!["注意事项","任务要求","常见问题"].includes(rule.category))return null;
  const text=cleanSubmission(rule.quote);
  if(!text)return {requirements:[],remaining:[]};
  if(rule.kind!=="requirement"&&!submissionPattern.test(text)&&!submissionPattern.test(rule.topic||""))return null;
  const requirements=[],remaining=[];
  for(const sentence of text.replace(/^[（(](.*)[）)]$/u,"$1").split(/[。；;]/u).filter(Boolean)){
    const pieces=sentence.split(/[，,](?=(?:禁止|严禁|不得一稿多投))/u);
    for(const part of pieces){
      if(submissionPattern.test(part)||rule.kind==="requirement"&&!riskPattern.test(part))requirements.push(part.trim());
      else remaining.push(part.trim());
    }
  }
  if(!requirements.length && submissionPattern.test(rule.topic||"") && !riskPattern.test(text))return {requirements:[text],remaining:[]};
  return requirements.length?{requirements:[requirements.join("；")],remaining}:null;
}
