import sys,json,base64,re,hashlib,sqlite3,unicodedata
from pathlib import Path
import numpy as np
root=Path(sys.executable if getattr(sys,'frozen',False) else __file__).resolve().parent
def speech(data):
 import sherpa_onnx
 model=sherpa_onnx.OfflineRecognizer.from_paraformer(paraformer=str(root/'model.int8.onnx'),tokens=str(root/'tokens.txt'),num_threads=2)
 stream=model.create_stream()
 stream.accept_waveform(16000,np.frombuffer(base64.b64decode(data),dtype='<i2').astype(np.float32)/32768)
 model.decode_stream(stream)
 return stream.result.text.strip()
def search(req):
 import onnxruntime as ort
 v={t:i for i,t in enumerate((root/'vocab.txt').read_text(encoding='utf8').splitlines())}
 def tokenize(s):
  out=[v['[CLS]']]
  for word in re.findall(r'[a-z0-9]+|[^\s]',unicodedata.normalize('NFKC',s).lower()):
   parts=[]
   while word:
    prefix='##' if parts else ''
    end=min(len(word),50)
    while end and prefix+word[:end] not in v:end-=1
    if not end:parts=[v['[UNK]']];break
    parts.append(v[prefix+word[:end]]);word=word[end:]
   out.extend(parts)
   if len(out)>=510:break
  return out[:510]+[v['[SEP]']]
 opts=ort.SessionOptions();opts.intra_op_num_threads=2
 model=ort.InferenceSession(str(root/'bge.onnx'),opts,providers=['CPUExecutionProvider'])
 def encode(lines):
  batch=[tokenize(s) for s in lines]
  ids=np.zeros((len(batch),max(map(len,batch))),dtype=np.int64)
  for i,row in enumerate(batch):ids[i,:len(row)]=row
  a=model.run(None,dict(input_ids=ids,attention_mask=(ids!=0).astype(np.int64),token_type_ids=np.zeros_like(ids)))[0][:,0,:]
  return a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-9)
 query=encode(['为这个句子生成表示以用于检索相关文章：'+req['query']])[0]
 db=sqlite3.connect(sys.argv[1]);db.execute('CREATE TABLE IF NOT EXISTS embeddings(scope TEXT,k TEXT,v BLOB,PRIMARY KEY(scope,k))')
 scope=req['scope']
 cache=dict(db.execute('SELECT k,v FROM embeddings WHERE scope=?',(scope,)))
 keys=[hashlib.sha256(x.encode()).hexdigest() for x in req['lines']]
 missing={k:x for k,x in zip(keys,req['lines']) if k not in cache or len(cache[k])!=2048}
 pairs=list(missing.items())
 for i in range(0,len(pairs),8):
  ks,xs=zip(*pairs[i:i+8])
  for k,a in zip(ks,encode(xs)):cache[k]=a.astype('<f4').tobytes()
 with db:
  db.execute('DELETE FROM embeddings WHERE scope=?',(scope,))
  db.executemany('INSERT INTO embeddings VALUES(?,?,?)',[(scope,k,cache[k]) for k in set(keys)])
 db.close()
 return sorted(range(len(keys)),key=lambda i:float(query@np.frombuffer(cache[keys[i]],dtype='<f4')),reverse=True)[:5]
if __name__=='__main__':
 req=json.load(sys.stdin.buffer)
 from picture import recognize
 print(json.dumps(recognize(req['picture']) if 'picture' in req else speech(req['audio']) if 'audio' in req else search(req)),flush=True)

