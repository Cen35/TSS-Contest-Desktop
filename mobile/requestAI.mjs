export async function requestAI(client,options,ms=90000){
 if(globalThis.navigator?.onLine===false)throw Error("当前离线，请恢复网络后重试")
 const ctrl=new AbortController()
 let timer
 try{
 const response=await Promise.race([client.functions.invoke("parse-document",{...options,signal:ctrl.signal}),new Promise((_,reject)=>{timer=setTimeout(()=>{reject(Error("AI 响应超时，请重试或分批上传"));ctrl.abort()},ms)})])
 if(response.error?.name==="FunctionsFetchError")throw Error("无法连接解析服务，请检查网络后重试")
 return response
 }finally{clearTimeout(timer)}
}
