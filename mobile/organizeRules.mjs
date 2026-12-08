const stages=[
  ["前期准备",/报名|注册|组队|资格审核|身份关联/],
  ["选题与调研",/选题|调研|竞品|用户画像/],
  ["作品制作",/制作|作品设计|创作|拍摄|剪辑|撰写|视频|策划案/],
  ["发布与运营",/发布|运营|复盘|挂载/],
  ["材料提交",/上传|报送|递交|提交|打包/],
  ["现场展示",/答辩|路演|现场展示|现场演讲/]
];
export function organize(rows,category){
  const groups=new Map();
  for(const row of rows.filter(r=>r.category===category)){
    let label=row.topic||row.heading||[...row.refs][0]?.split(" · 第 ")[0]||category;
    if(category==="任务要求"){
      label=row.phase||"核心任务";
    }
    if(!groups.has(label))groups.set(label,[]);
    groups.get(label).push(row);
  }
  const order=label=>{const i=stages.findIndex(([stage])=>stage===label);return i<0?stages.length:i};
  return [...groups].sort(([a],[b])=>category==="任务要求"?order(a)-order(b):0);
}
export function sourceHeadings(doc){
  let heading="";
  return (doc.pages||[]).map(page=>{
    const lines=page.text.split("\n"),sections=[];
    for(const line of lines){
      const match=line.match(/^#{1,6}\s+(.+)/);
      if(match)heading=match[1].trim();
      sections.push({line,heading});
    }
    return {page:page.page,sections};
  });
}
