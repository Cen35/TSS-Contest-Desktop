function bytes(id){return Uint8Array.from(atob(document.getElementById(id).textContent),s=>s.charCodeAt(0))}
function regions(prob,w,h){
 const seen=new Uint8Array(w*h),queue=new Int32Array(w*h),boxes=[];
 for(let i=0;i<prob.length;i++){
  if(seen[i]||prob[i]<.3)continue;
  let l=w,r=0,t=h,b=0,n=1,sum=0;queue[0]=i;seen[i]=1;
  for(let j=0;j<n;j++){
   const k=queue[j],x=k%w,y=Math.floor(k/w);
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);sum+=prob[k];
   for(let a=Math.max(0,y-1);a<=Math.min(h-1,y+1);a++)
    for(let z=Math.max(0,x-1);z<=Math.min(w-1,x+1);z++){
     const m=a*w+z;if(!seen[m]&&prob[m]>=.3){seen[m]=1;queue[n++]=m}
    }
  }
  if(r-l<4||b-t<3||sum/n<.5)continue;
  const d=.75*(b-t+1)*(r-l+1)/(b-t+r-l+2);
  boxes.push({x:Math.max(0,l-d),y:Math.max(0,t-d),w:r-l+2*d+1,h:b-t+2*d+1});
 }
 return boxes.sort((a,b)=>a.y-b.y||a.x-b.x);
}
async function infer(session,c,det){
 const w=c.width,h=c.height,n=w*h,raw=c.getContext("2d").getImageData(0,0,w,h).data;
 const tensor=new Float32Array(n*3);
 for(let k=0;k<3;k++)for(let i=0;i<n;i++)
  tensor[k*n+i]=(raw[i*4+2-k]/255-(det?[.485,.456,.406][k]:.5))/(det?[.229,.224,.225][k]:.5);
 const out=await session.run({[session.inputNames[0]]:new window.ort.Tensor("float32",tensor,[1,3,h,w])});
 return out[session.outputNames[0]];
}
export async function mobileOCR(canvas,progress){
 const ort=window.ort;
 ort.env.wasm.numThreads=1;
 if(!ort.env.wasm.wasmPaths?.mjs)ort.env.wasm.wasmPaths={wasm:URL.createObjectURL(new Blob([bytes('binary')],{type:'application/wasm'})),mjs:URL.createObjectURL(new Blob([bytes('module140')],{type:'text/javascript'}))};
 const c=document.createElement("canvas"),ratio=Math.min(2,1280/Math.max(canvas.width,canvas.height));
 c.width=Math.max(32,Math.round(canvas.width*ratio/32)*32);c.height=Math.max(32,Math.round(canvas.height*ratio/32)*32);
 c.getContext('2d').drawImage(canvas,0,0,c.width,c.height);
 const load=id=>ort.InferenceSession.create(bytes(id),{executionProviders:['wasm']});
 const det=await load('ocrDet');let boxes;
 try{const out=await infer(det,c,true);boxes=regions(out.data,c.width,c.height)}finally{await det.release()}
 if(boxes.length>280)throw Error("文字区域太多，请分段截图后识别");
 const chars=['',...new TextDecoder().decode(bytes('ocrChars')).trimEnd().split(/\r?\n/),' '];
 const rec=await load('ocrRec'),lines=[],warnings=[];
 try{
  for(const [j,q] of boxes.entries()){
   if(j%5===0){progress('正在识别 '+(j+1)+' / '+boxes.length);await new Promise(resolve=>setTimeout(resolve,5))}
   const crop=document.createElement('canvas');crop.height=48;crop.width=Math.max(32,Math.min(1440,Math.ceil(48*q.w/q.h)));
   const ctx=crop.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,crop.width,48);
   ctx.drawImage(canvas,q.x*canvas.width/c.width,q.y*canvas.height/c.height,q.w*canvas.width/c.width,q.h*canvas.height/c.height,0,0,crop.width,48);
   const out=await infer(rec,crop,false),size=out.dims[2],a=out.data;
   let text='',prev=-1,total=0,count=0;
   for(let i=0;i<a.length;i+=size){
    let best=0;for(let k=1;k<size;k++)if(a[i+k]>a[i+best])best=k;
    if(best&&best!==prev){text+=chars[best]||'';total+=a[i+best];count++}prev=best;
   }
   if(!text.trim()||total/count<.48)continue;
   if(total/count<.9)warnings.push(text);
   lines.push({...q,text});
  }
 }finally{await rec.release()}
 const stages=lines.filter(q=>q.x<c.width*.25&&/^(省资格赛|省赛|初赛|复赛|决赛|全国总决赛|全球总决赛)$/.test(q.text));
 const formulas=lines.filter(q=>q.x>c.width*.45&&/总成绩.*[%％].*[%％]/.test(q.text));
 const grouped=!!stages.length&&stages.length===formulas.length&&lines.some(q=>q.text==='赛段')&&stages.every((s,i)=>s.y>=formulas[i].y&&s.y<(formulas[i+1]?.y??Infinity));
 if(!grouped)return {text:lines.map(q=>q.text).join('\n'),warnings,grouped};
 const blocks=lines.filter(q=>q.y<formulas[0].y).map(q=>q.text);
 stages.forEach((s,i)=>{
  const band=lines.filter(q=>q!==s&&q.y>=formulas[i].y&&q.y<(formulas[i+1]?.y??Infinity)),edge=formulas[i].x-c.width*.02;
  blocks.push('\n### '+s.text+'\n',band.filter(q=>q.x<edge).map(q=>q.text).join(' · '),...band.filter(q=>q.x>=edge).map(q=>q.text))
 });
 return {text:blocks.join('\n'),warnings,grouped};
}
