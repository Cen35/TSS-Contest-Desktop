import {registrationDates} from "./registration.mjs";
import {extractSubmission} from "./submissionRules.mjs";
import {organize} from "./organizeRules.mjs";

function artifact(topic){
  return topic.replace(/^(?:提交|上传|制作|撰写|创作)(?=.{2})/u,"").replace(/(?:的)?(?:提交|上传|创作|制作|撰写)$/u,"")||topic;
}

function registrationChannel(rule){
  const channel=/(?:PC端|电脑端|网页端|官网|网上|线上|移动端|手机端|微信端)报名/i;
  const title=rule.topic||"";
  const match=title.match(channel)||rule.quote.match(/^\s*(?:\d+[.、．]\s*)?(?:大赛)?((?:PC端|电脑端|网页端|官网|网上|线上|移动端|手机端|微信端)报名)/i);
  if(!match)return null;
  const stage=(title+" "+rule.quote.split(/[：:]/,1)[0]).match(/校内选拔赛|校赛|省赛|区域赛|总决赛|初赛|复赛/);
  return (stage?.[0]||"")+"官网报名";
}

export function taskGroups(all,id,checks){
  const groups=new Map();
  const specs=[],tasks=[];
  for(const rule of all){
    const split=extractSubmission(rule);
    if(!split){tasks.push(rule);continue}
    for(const quote of split.requirements)specs.push({...rule,quote});
    if(rule.category==="任务要求")for(const quote of split.remaining)tasks.push({...rule,quote});
  }
  for(const [phase,rules] of organize(tasks,"任务要求")){
    for(const rule of rules){
      const work=["作品制作","材料提交"].includes(phase);
      const topic=rule.parentTopic||rule.topic||rule.quote;
      const signup=registrationChannel(rule);
      const title=signup||(work?artifact(topic):topic);
      const group=work?"作品制作与提交":phase;
      const key=JSON.stringify([group,title]);
      if(!groups.has(key))groups.set(key,{id:key,group,title,signup,actions:[],notes:[]});
      const row=groups.get(key);
      const introduction=/(?:以下|如下)(?:要素|内容|要求|部分)?\s*[：:]?\s*$/.test(rule.quote);
      const outline=/(?:目录|概要|引言).*[2-9][.、．]/s.test(rule.quote);
      const action=/(?:提交|上传|制作|拍摄|撰写|编写|创作|发布|报名|签署|注册|完成|编制|设计|制定|填写|发送|录制|打印|携带)/.test(rule.quote);
      const guidance=/紧扣|紧密围绕|音画同步|画面清晰|不得|禁止|原创性|一致性|引用规范/.test(rule.quote);
      if(introduction||outline||rule.parentTopic||(!action&&(work||guidance))||(guidance&&!/(?:提交|上传|拍摄|撰写|发布)/.test(rule.quote))){
        row.notes.push(rule);
      }else row.actions.push({...rule,actionPhase:phase});
    }
  }
  for(const spec of specs){
    const candidates=[...groups.values()].filter(row=>row.group==="作品制作与提交");
    const target=(/每队提交[\s*]*(一份)?(数字)?营销方案/.test(spec.quote)&&candidates.find(r=>/营销方案/.test(r.title)))||candidates.find(row=>row.title===(spec.target||spec.topic))||
      candidates.find(row=>row.title.length>1&&spec.quote.includes(row.title))||
      candidates.find(row=>/作品提交|提交作品|^作品$/.test(row.title))||
      (candidates.length===1&&candidates[0].actions.some(a=>a.actionPhase==="材料提交")?candidates[0]:null);
    const key=JSON.stringify(["作品制作与提交","作品提交"]);
    const row=target||groups.get(key)||{id:key,group:"作品制作与提交",title:"作品提交",actions:[],notes:[]};
    if(!target)groups.set(key,row);
    const requirements=row.requirements||=[];
    const existing=requirements.find(r=>r.quote.replace(/\s/g,"")===spec.quote.replace(/\s/g,""));
    if(existing){for(const ref of spec.refs||[])existing.refs.add(ref);continue}
    requirements.push({...spec,category:"作品要求",refs:new Set(spec.refs),actionPhase:"作品提交要求"});
  }
  const rows=[...groups.values()];
  for(const note of tasks.filter(r=>r.category==="注意事项")){
    const candidates=rows.filter(row=>row.group==="作品制作与提交"&&(note.topic===row.title||note.heading?.includes(row.title)||note.quote.includes(row.title)));
    if(candidates.length===1)candidates[0].notes.push(note);
  }
  for(const row of rows){
    // A registration form can span several PDF lines, followed by its address.
    const actions=[];
    for(const rule of row.actions){
      const previous=actions.at(-1);
      const text=rule.quote.trim();
      const form=previous && /金山文档|WPS云文档|在线表单|登记表/.test(previous.displayQuote||previous.quote);
      const related=previous && [...(rule.refs||[])].some(ref=>previous.refs?.has(ref));
      if(form && related && /^https?:\/\/[^\s]+$/i.test(text)){
        previous.links=[...new Set([...(previous.links||[]),text])];
      }else if(form && related && /(?:登记|报名|信息表|登记表)$/.test(text) && !/^(?:提交|填写|完成|登录|请|参加|[0-9])/.test(text)){
        previous.displayQuote=(previous.displayQuote||previous.quote)+text;
      }else actions.push({...rule});
    }
    if(row.signup && actions.length){
      const first=actions.find(r=>checks.has(id(r)))||actions[0];
      const text=actions.map(r=>(r.topic||"")+" "+r.quote).join("\n");
      const both=/PC端|电脑端|官网|网上|网页端/i.test(text)&&/移动端|手机端|微信端/.test(text);
      const details=actions.flatMap(r=>r.requirements?.length?r.requirements:[r.displayQuote||r.quote]);
      row.actions=[{...first,memberIds:actions.map(id),requirements:[...new Set([...(both?["支持PC端或移动端操作"]:[]),...details])],refs:new Set(actions.flatMap(r=>[...(r.refs||[])]))}];
    }else row.actions=actions;
    if(row.requirements){
      const parts=text=>text.split(/[，,；;。\n]/u).map(x=>x.replace(/\s/gu,"")).filter(Boolean);
      row.requirements=row.requirements.filter(short=>{
        const parent=row.requirements.find(long=>long!==short&&parts(long.quote).length>parts(short.quote).length&&parts(short.quote).every(p=>parts(long.quote).includes(p)));
        if(parent)for(const ref of short.refs)parent.refs.add(ref);
        return !parent;
      });
    }
    if(/营销方案/.test(row.title)){
      const outline=row.notes.find(r=>/目录.*2[.、．]/s.test(r.quote));
      if(outline){
        row.outline=outline;
        row.notes=row.notes.filter(r=>r!==outline&&!/营销方案应当包括但不限于以下要素[：:]?$/.test(r.quote.trim()));
      }
    }
    row.actions.push(...(row.requirements||[]));
    if(!row.actions.length && /营销方案/.test(row.title)){
      const index=row.notes.findIndex(r=>/目录|应当包括/.test(r.quote));
      if(index>=0)row.actions.push({...row.notes.splice(index,1)[0],actionPhase:"作品制作"});
    }
    const n=row.actions.length,done=row.actions.filter(r=>checks.has(id(r))).length;
    row.partial=done>0&&done<n;
    row.checked=n>0&&done===n;
    row.progress=n>1?done+" / "+n:n===0?"说明":null;
    row.rules=[...row.actions,...row.notes];
  }
  const signupRows=rows.filter(row=>row.actions.length && (row.signup||/报名$/.test(row.title)));
  const deadlines=registrationDates(all);
  for(const {rule,stage,end} of deadlines){
    let row=signupRows.find(r=>stage && (r.title+r.group).includes(stage));
    if(!row && deadlines.length===1 && signupRows.length===1)row=signupRows[0];
    if(!row){
      const action={...rule,category:"任务要求",quote:stage+"报名 "+new Date(end).toISOString().slice(0,10),displayQuote:rule.quote,actionPhase:"报名",refs:rule.refs||new Set()};
      row={id:id(action),group:"前期准备",title:stage+"报名",actions:[action],rules:[action],checked:checks.has(id(action)),notes:[]};
      rows.unshift(row);
    }
    row.registrationEnd=end;
  }
  return rows;
}
