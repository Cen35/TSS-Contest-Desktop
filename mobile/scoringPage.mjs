import {fixOcrErrors} from "./draftText.mjs";
import {scoreFields,scoreView} from "./supabase/functions/parse-document/scoreFields.mjs";

export function cleanScoreText(value){
  return fixOcrErrors(value).replace(/技术\s+方向/g,"技术方向")
    .replace(/(总成绩|总分)\s*[一—]\s*(?=[^。；\n]{0,45}[×xX*%％])/g,"$1 = ").trim();
}
const formulaMarker=/[=＝%％]/;
function clauses(value){
  return cleanScoreText(value).split(/[。；;\n]+|[，,](?!\d{3}(?:\D|$))/u).map(s=>s.trim()).filter(Boolean);
}
// Normalize presentation differences while keeping operands attached to their weights.
function compareFormulas(rows,contest){
  const groups=new Map();
  for(const row of rows){
    const detail=row.detail.normalize("NFKC").replace(/\s/g,"").replace(/[xX*]/g,"×");
    let scope=row.scope.replace(/^(团队总成绩|团队总分|计分公式|评分说明|团队成绩)$/,"");
    const weighted=/实验/.test(detail)&&/理论/.test(detail)&&/总成绩|总分/.test(detail);
    const [left,right]=detail.split("=");
    const expression=(right||detail).replace(/团队/g,"").replace(/成绩/g,"").split("+").sort().join("+");
    // 本届华为 ICT 实践赛旧数据丢失赛段时，按原表核对两项权重。
    if(weighted && /华为\s*ICT/i.test(contest) && !/省赛|资格赛|决赛|网络/.test(scope+row.title+detail)){
      const stage=new Map([
        ["实验×40%+理论×60%","省资格赛"],
        ["实验×60%+理论×40%","省赛"]
      ]).get(expression);
      if(stage){
        scope=stage+" · 基础软件、云";
        row.scope=scope;
      }
    }
    const target=weighted?"团队实验理论总分":right?left:detail.replace(/\d+(?:\.\d+)?/g,"#");
    const key=JSON.stringify([scope,target]);
    if(!groups.has(key))groups.set(key,new Map());
    const variants=groups.get(key);
    if(!variants.has(expression))variants.set(expression,row);
  }
  const scoring=[],conflicts=[];
  for(const variants of groups.values()){
    const rows=[...variants.values()];
    if(rows.length===1)scoring.push(rows[0]);
    else conflicts.push(rows);
  }
  return {scoring,conflicts};
}

export function scoringPage(items,contest=""){
  const output={exam_info:[],scoring:[],bonus_policy:[],other:[]},seen=new Set();
  function add(kind,row){
    const key=JSON.stringify([kind,row]);
    if(!seen.has(key)){seen.add(key);output[kind].push(row)}
  }
  let pending=null;
  function sentence(text,scope,title){
    if(pending){
      if(/^成绩(?:为|是|等于|按|由|计算|指)/.test(text)&&(!scope||!pending.scope||scope===pending.scope)){text=pending.text+text;scope=scope||pending.scope}
      else add("other",pending);
      pending=null;
    }
    if(/团队(?:实验|理论)$/.test(text)&&!formulaMarker.test(text)){pending={text,scope};return}
    if(formulaMarker.test(text))add("scoring",{scope,title:title||"计分公式",detail:text});
    else if(/\d+道/.test(text)){
      const parsed=scoreView([{category:"计分点",topic:scope,quote:text}]);
      for(const row of parsed.exam_info)add("exam_info",row);
      const rest=text.replace(/\d+(?:[-至]\d+)?道|\d+分钟|\d+分|线下集中|线上集中|综合实验|判断|单选|多选|[、\s]/g,"");
      if(rest.length>=3)add("other",{scope,text});
    }else if(!/^(理论|实验)?赛项\s*\d*$/.test(text))add("other",{scope,text});
  }
  for(const item of items||[]){
    if(!item)continue;
    const data=scoreFields(item);
    for(const [kind,rows] of Object.entries(data)){
      for(const entry of rows){
        const row=Object.fromEntries(Object.entries(entry).map(([k,v])=>[k,cleanScoreText(v)]));
        if(kind==="scoring")for(const part of clauses(row.detail))sentence(part,row.scope||"",row.title);
        else add(kind,row);
      }
    }
    if(!Object.keys(data).length)for(const part of clauses(item.quote))sentence(part,cleanScoreText(item.topic));
  }
  if(pending)add("other",pending);
  const explanations=[];
  for(const row of output.other){
    const {scope,text}=row;
    const previous=explanations.at(-1);
    if(previous?.scope===scope && /\d{4}$/.test(previous.text) && /^年\d+月/.test(text)){
      previous.text+=text;continue;
    }
    const cert=text.match(/^(HCIA|HCIP|HCIE)(?:认证|证)?加(\d+分)$/i);
    if(cert){add("bonus_policy",{scope,cert:cert[1].toUpperCase(),points:cert[2]});continue}
    if(/^(?:理论|实验|判断|单选|多选|团队赛|单选、\s*多选|\d+分|[（(]?比赛客户端[）)]?|[（(]赛区可选[）)]|B人一组|实验和理论比赛均)$/.test(text))continue;
    explanations.push({...row});
  }
  output.other=explanations;
  return {...output,...compareFormulas(output.scoring,contest)};
}
