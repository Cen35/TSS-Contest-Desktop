import urllib.request as u,tarfile,hashlib,shutil
from pathlib import Path
for name,path in [('bge.onnx','onnx/model_quantized.onnx'),('vocab.txt','vocab.txt')]:
 u.urlretrieve('https://huggingface.co/Xenova/bge-small-zh-v1.5/resolve/main/'+path,name)
u.urlretrieve('https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-paraformer-zh-small-2024-03-09.tar.bz2','asr.tar.bz2')
with tarfile.open('asr.tar.bz2') as t:
 for m in t:
  if m.isfile() and Path(m.name).name in ['tokens.txt','model.int8.onnx','0.wav']:
   Path(Path(m.name).name).write_bytes(t.extractfile(m).read())
for name,expected in {'bge.onnx': '15b717c382bcb518ba457b93ea6850ede7f4f1cd8937454aa06972366cd19bcc', 'vocab.txt': '45bbac6b341c319adc98a532532882e91a9cefc0329aa57bac9ae761c27b291c', 'model.int8.onnx': '3ef6c19369b912f7caf3cef8e545c5ccd1a33d9d7ec792a46668dc41c4b229ec', 'tokens.txt': '4b2d964e18b9cf139b473003b6698fb2ed9a2a5ec55b93daa677b28f578897aa'}.items():
 if hashlib.sha256(Path(name).read_bytes()).hexdigest()!=expected:raise ValueError(name)
 shutil.copy(name,'dist/localai')
shutil.copy('NOTICE.txt','dist/localai')
