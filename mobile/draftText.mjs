import "./draftPunctuation.js";
import {fix_ocr_errors} from "./supabase/functions/parse-document/fixOcr.mjs";

const corrections={"普级":"晋级","按圆":"按图","看则":"否则","成动":"成绩","么手":"选手","黑计":"累计","技大方向":"技术方向","CIP":"HCIP"};
export function fixOcrErrors(value){
  const text=typeof value==="string"?value:"";
  return globalThis.cleanDraftPunctuation(fix_ocr_errors(text).replace(/普级|按圆|看则|成动|么手|黑计|技大方向|(?<![A-Za-z])CIP(?![A-Za-z])/g,word=>corrections[word]));
}
export const tabs=["任务节点","计分规则","注意事项"];
export function draftTab(category){
  return category==="计分点"?1:category==="注意事项"?2:0;
}

