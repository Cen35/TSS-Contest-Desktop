export async function readImageText(bridge,encoded){
  const id=crypto.randomUUID();
  try{
    bridge.startImageRecognition(id,encoded);
    const deadline=Date.now()+120000;
    while(Date.now()<deadline){
      const raw=bridge.readImageRecognition(id);
      if(typeof raw!=="string")throw new Error("无法读取手机识别结果，请重新打开 TSS。");
      if(raw){
        const result=JSON.parse(raw);
        if(result.error)throw new Error(result.error);
        if(typeof result.text!=="string"||!result.text.trim())throw new Error("图中没有识别到文字，请上传清晰的赛事通知截图。");
        return result.text.trim();
      }
      await new Promise(resolve=>setTimeout(resolve,200));
    }
    throw new Error("手机识别图片超时，请重试。");
  }finally{bridge.clearImageRecognition(id)}
}
