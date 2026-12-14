import wave,base64,json,subprocess,sys
def call(r):
 p=subprocess.run([sys.argv[1],'test.sqlite'],input=json.dumps(r).encode(),stdout=subprocess.PIPE,check=True)
 return json.loads(p.stdout)
with wave.open('0.wav') as w:
 print(w.getframerate());s=call({'audio':base64.b64encode(w.readframes(w.getnframes())).decode()});print(s);assert s
r={'scope':'test','lines':['评分由创意和可行性组成','参赛作品须在三月十日之前上传至官网','每支队伍最多三名学生'],'query':'什么时候交作品'}
for i in range(2):
 a=call(r);print(a);assert a[0]==1
