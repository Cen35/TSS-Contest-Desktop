// A contents list in the same document establishes which deliverable owns a section.
export function sectionOwners(items){
  const owners=new Map();
  for(const item of items){
    if(item.category!=="任务要求"||!/(方案|报告书|策划书|报告)$/.test(item.topic||"")||!/[2-9][.．、]/.test(item.quote))continue;
    for(const section of items){
      const title=section.topic?.trim();
      if(section.category!=="任务要求"||!title||title===item.topic||!item.quote.includes(title))continue;
      if(!owners.has(title))owners.set(title,new Set());
      owners.get(title).add(item.topic);
    }
  }
  return owners;
}
export function classifyRule(item,owners){
  if(item.category!=="任务要求")return item;
  const guidance=/^(?:数字营销效果|创新性(?:要求)?|策划一致性|引用规范|附录材料|假设阐述|原创性要求|参考文献规范|格式规范)$/u;
  const topic=(item.topic||"").trim();
  if(/^(?:团队组建|参赛队伍组建|组建参赛队伍|组建团队|组队)$/.test(topic))return {...item,topic:"组建参赛队伍",phase:"前期准备"};
  const heading=item.quote.trim().split(/[：:。；\n]/u)[0];
  const naming=/^(?:文件|作品|附件|材料)(?:命名|名格式)(?:要求|规范|规则|格式|说明)?$/.test(topic)||/(?:文件名|作品名)(?:格式为|应为|须为)|(?:作品|文件)须?按.{0,20}命名/.test(item.quote);
  const elimination=/淘汰作品处理/.test(topic)&&!/(?:参赛队|团队|选手)(?:应|须|需)(?:提交|上传|撤回)/.test(item.quote);
  if(naming||elimination)return {...item,category:"注意事项",phase:""};
  if(/(?:另行|单独|另附|另需)(?:制作|编写|提供|提交|上传)|(?:提交|上传|撰写|编制)(?:一份|独立的?)(?:[^，。；]{0,16})(?:报告|清单|附件|方案)/u.test(item.quote))return item;
  if(!guidance.test(topic)&&!guidance.test(heading)){
    const parents=owners instanceof Map&&owners.get(topic);
    return parents?.size===1?{...item,parentTopic:[...parents][0],phase:"作品制作"}:item;
  }
  return {...item,category:"注意事项",phase:"",topic:guidance.test(topic)?topic:heading};
}
