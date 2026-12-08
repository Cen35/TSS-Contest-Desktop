import React,{useState} from "react";

export default function DeleteFile({name,disabled=false,onDelete}){
  const [confirming,setConfirming]=useState(false);
  const [pending,setPending]=useState(false);
  const [error,setError]=useState("");
  async function remove(){
    if(pending||disabled)return;
    setPending(true);setError("");
    try{await onDelete();setConfirming(false)}
    catch(e){setError(e.message||"删除失败，请重试。")}
    finally{setPending(false)}
  }
  if(!confirming)return <button type="button" className="ml-auto shrink-0" disabled={disabled} onClick={()=>setConfirming(true)}>删除</button>;
  return <div className="col-span-full min-w-0 w-full border-t pt-3 text-sm" role="group" aria-label="确认删除文件">
    <p className="whitespace-normal break-all">删除「{name}」？</p>
    <div className="mt-2 flex flex-wrap justify-end gap-2">
    <button type="button" className="min-h-11 whitespace-nowrap rounded-lg px-3" disabled={pending} onClick={()=>{setConfirming(false);setError("")}}>取消</button>
    <button type="button" className="min-h-11 whitespace-nowrap rounded-lg bg-red-50 px-3 text-red-700" disabled={pending||disabled} onClick={remove}>{pending?"正在删除…":"确认删除"}</button>
    </div>
    {error&&<p role="alert">{error}</p>}
  </div>;
}
