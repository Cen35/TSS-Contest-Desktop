import re,base64
def recognize(encoded):
 import cv2,numpy as np
 from rapidocr_onnxruntime import RapidOCR
 img=cv2.imdecode(np.frombuffer(base64.b64decode(encoded),np.uint8),cv2.IMREAD_COLOR)
 h,w=img.shape[:2]
 factor=min(3,2800/max(w,h))
 if factor>1:img=cv2.resize(img,None,fx=factor,fy=factor,interpolation=cv2.INTER_CUBIC)
 engine=RapidOCR(intra_op_num_threads=3,inter_op_num_threads=1,max_side_len=2800,use_cls=False)
 res,_=engine(img,use_cls=False)
 rows=[(box[0][0]/img.shape[1],box[0][1],s.strip(),c) for box,s,c in (res or []) if s.strip() and not (s.strip() in ['+','◆','◇'] and c<.8)]
 return render(rows)
def render(rows):
 rows=sorted(rows,key=lambda a:a[1])
 stages=[r for r in rows if r[0]<.25 and re.fullmatch('省资格赛|省赛|全国总决赛|中国总决赛|全球总决赛|初赛|决赛|复赛',r[2])]
 formulas=[r for r in rows if r[0]>.45 and re.search(r'总成绩.*[%％].*[%％]',r[2])]
 flags=[r[2] for r in rows if r[3]<.9]
 # Only pair a left-hand stage with a formula when every vertical band is unambiguous.
 if len(stages)==len(formulas)>0 and any(r[2]=='赛段' for r in rows) and all(a[1]<=b[1]<(formulas[i+1][1] if i+1<len(formulas) else float('inf')) for i,(a,b) in enumerate(zip(formulas,stages))):
  head=[r for r in rows if r[1]<formulas[0][1]]
  start=next(r[1] for r in head if r[2]=='赛段')
  parts=[r[2] for r in head if r[1]<start-6]+[' · '.join(r[2] for r in sorted(head) if r[1]>=start-6)]
  for i,(formula,stage) in enumerate(zip(formulas,stages)):
   band=[r for r in rows if formula[1]<=r[1] and (i+1==len(formulas) or r[1]<formulas[i+1][1]) and r!=stage]
   parts.append('\n### '+stage[2]+'\n')
   sep=formula[0]-.02
   left=[r for r in band if r[0]<sep]
   label=next((r for r in head if r[2]=='赛项'),None)
   column=next((r for r in head if r[2]=='比赛内容'),None)
   if label and column:
    split=(column[0]+label[0])/2
    parts.extend(r[2] for r in left if r[0]<label[0]*.65)
    tags=[r for r in left if label[0]*.65<=r[0]<split]
    remaining=[r for r in left if r[0]>=split]
   else:tags=[];remaining=left
   groups=[]
   for r in remaining:
    if not groups or r[1]-groups[-1][0][1]>imgap(rows)*1.35:groups.append([])
    groups[-1].append(r)
   parts.extend('- '+' · '.join(r[2] for r in sorted(g,key=lambda r:round(r[0],1))) for g in groups)
   primary=[r[2] for r in tags if r[1]<stage[1]+imgap(rows)]
   if primary:parts.append('赛项：'+' '.join(primary))
   parts.append('')
   last=None;gap=imgap(rows)
   for r in band:
    if tags and r[0]>=sep and any(t[1]>stage[1]+gap and abs(t[1]-r[1])<gap*1.5 and t[2] not in parts for t in tags):
     near=min(tags,key=lambda t:abs(t[1]-r[1]))
     if abs(near[1]-r[1])<gap*1.5:parts.append(near[2]);last=None
    if r[0]<sep:continue
    if last and abs(last[0]-r[0])<.012 and r[1]-last[1]<gap*.94 and not re.search(r'[。！：:]$',last[2]):
     parts[-1]+=r[2]
    else:parts.append(r[2])
    last=r
  return dict(text='\n'.join(parts),warnings=flags,grouped=True)
 return dict(text='\n'.join(r[2] for r in rows),warnings=flags,grouped=False)
def imgap(rows):
 return (max(r[1] for r in rows)-min(r[1] for r in rows))*.025

