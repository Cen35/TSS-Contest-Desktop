import {toMarkdown} from "@mdgate/docx";

export async function wordMarkdown(file){
  if(file.size>10*1024*1024)throw new Error("请选择 10 MB 以内的 Word 文档。");
  let text;
  try{
    text=(await toMarkdown(new Uint8Array(await file.arrayBuffer()))).trim();
  }catch{
    throw new Error("无法读取 Word 文档，请确认文件可以打开，并另存为未加密的 .docx。");
  }
  if(!text)throw new Error("Word 文档中没有可读文字。扫描件请先做文字识别。");
  return text;
}
