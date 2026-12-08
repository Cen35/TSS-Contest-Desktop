import {fix_ocr_errors} from "./fixOcr.mjs";
const fields={
  scoring:["scope","title","detail"],
  bonus_policy:["scope","cert","points","limit","conditions"],
  exam_info:["scope","type","format","questions","count","duration","total","team"]
};

export function scoreFields(item){
  const result={};
  for(const [kind,keys] of Object.entries(fields)){
    if(!Array.isArray(item[kind]))continue;
    const records=[];
    for(const entry of item[kind]){
      if(!entry||typeof entry!=="object")continue;
      const row={};
      for(const key of keys)if(typeof entry[key]==="string"&&entry[key].trim())row[key]=fix_ocr_errors(entry[key]).trim();
      if(kind==="scoring"?row.detail:kind==="bonus_policy"?row.cert&&row.points:keys.slice(1).some(k=>row[k]))records.push(row);
    }
    if(records.length)result[kind]=records;
  }
  return result;
}

export function scoreView(items){
  const result={scoring:[],bonus_policy:[],exam_info:[],other:[]};
  const seen=new Set();
  function add(kind,row){
    if(kind==="scoring"&&row.scope&&result.scoring.some(r=>r.scope===row.scope&&r.title===row.title&&r.detail.replace(/\d+(?=%)/g,"#")===row.detail.replace(/\d+(?=%)/g,"#")))return;
    const key=kind+JSON.stringify(row).replace(/\s/g,"");
    if(!seen.has(key)){seen.add(key);result[kind].push(row)}
  }
  for(const item of items){
    const data=scoreFields(item);
    if(Object.keys(data).length){
      for(const [kind,rows] of Object.entries(data))for(const row of rows)add(kind,row);
      continue;
    }
    if(item.category!=="计分点")continue;
    const text=fix_ocr_errors(item.quote||"").trim();
    if(text.length<3||/^(?:理论|实验|实践)?(?:赛项|题型|时长|总分)\s*\d*$/.test(text))continue;
    if(/[=＝]/.test(text)&&/[%％]/.test(text)){
      add("scoring",{scope:item.topic||"",title:"计分公式",detail:text});
    }else if(/\d+道/.test(text)){
      const row={scope:item.topic||""};
      for(const [key,pattern] of Object.entries({count:/\d+(?:[-至]\d+)?道/,total:/\d+分(?!钟)/,duration:/\d+分钟/,format:/线下集中|线上集中/})){
        const match=text.match(pattern);if(match)row[key]=match[0];
      }
      row.questions=[...new Set(text.match(/判断|单选|多选|综合实验/g)||[])].join("、");
      add("exam_info",row);
    }else add("other",text);
  }
  return result;
}
