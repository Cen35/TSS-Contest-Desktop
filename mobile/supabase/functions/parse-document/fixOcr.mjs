const corrections=new Map(Object.entries({
  "成晴":"成绩","实精":"实验","实输":"实验","实岭":"实验","同论":"理论","加Q50分":"加50分"
}));
const words=new RegExp([...corrections.keys()].join("|"),"gu");
const formula=/团队总成绩\s*[-—=＝]\s*(?:团队)?实验\s*成[绩动]\s*[xX×*]\s*(\d+(?:\.\d+)?)\s*[%％]\s*[+＋]\s*(?:团队)?理论\s*(?:成绩|或)\s*[xX×*]\s*(\d+(?:\.\d+)?)\s*[%％]/gu;

function cleanScope(text,ict){
  const matches=[...text.matchAll(formula)];
  if(!matches.length)return text;
  const stage=text.match(/^(省资格赛|省赛)/u)?.[1];
  const expected=ict && stage ? (stage==="省资格赛"?"40/60":"60/40") : "";
  const ratios=matches.map(m=>m[1]+"/"+m[2]);
  const seen=new Set();
  return text.replace(formula,(raw,lab,theory)=>{
    const ratio=lab+"/"+theory;
    if(seen.has(ratio))return "";
    seen.add(ratio);
    if(expected && ratios.includes(expected) && ratio===expected.split("/").reverse().join("/"))return "";
    return "团队总成绩 = 团队实验成绩×"+lab+"% + 团队理论成绩×"+theory+"%";
  });
}

export function fix_ocr_errors(text){
  const corrected=text.replace(words,word=>corrections.get(word));
  const ict=/第十一届华为\s*ICT大赛/u.test(corrected);
  return corrected.split(/(\n[ \t]*\n)/u).map(block=>block.split(/(?=省资格赛|省赛|中国总决赛|全球总决赛|网络赛项|基础软件赛项|云赛项|高教组|高职组)/u).map(scope=>cleanScope(scope,ict)).join("")).join("");
}
