export function requirementLines(quote){
  const text=quote.replace(/\*\*([^*]+?)\*\*/gu,"$1");
  const lines=[];
  let buffer="",depth=0;
  function flush(){
    if(buffer.trim())lines.push(buffer.trim());
    buffer="";
  }
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(!depth && /\d/.test(c) && !/[\d.]/.test(text[i-1]||" ") && /^\d{1,2}[.．、]\s*(?=[\u3400-\u9fff])/.test(text.slice(i)))flush();
    if("（(《【".includes(c))depth++;
    if("）)》】".includes(c))depth=Math.max(0,depth-1);
    buffer+=c;
    if(!depth && c==="\n")flush();
  }
  flush();
  const second=lines[1]?.match(/^2([.．、])(\s*)(?![\d\s])/u);
  if(second && !/^(?:\d|[①-⑳（(])/.test(lines[0]) && !/[：:。！？]$/.test(lines[0])){
    lines[0]="1"+second[1]+second[2]+lines[0];
  }
  return lines;
}
