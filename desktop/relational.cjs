module.exports=function(db){
 db.exec(`PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS competitions(id TEXT PRIMARY KEY,name TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS documents(contest TEXT REFERENCES competitions ON DELETE CASCADE,source TEXT,PRIMARY KEY(contest,source));
 CREATE TABLE IF NOT EXISTS entries(contest TEXT,source TEXT,position INTEGER,category TEXT,topic TEXT,detail TEXT,PRIMARY KEY(contest,source,position),FOREIGN KEY(contest,source) REFERENCES documents ON DELETE CASCADE);
 CREATE TABLE IF NOT EXISTS completions(contest TEXT REFERENCES competitions ON DELETE CASCADE,task TEXT,PRIMARY KEY(contest,task));`)
 function sync(t,k,v){
 const data=v===null?null:JSON.parse(v)
 if(t==='contests'){
 const list=data?.all||[]
 for(const {id} of db.prepare('SELECT id FROM competitions').all())if(!list.some(c=>c.id===id)){
 db.prepare('DELETE FROM competitions WHERE id=?').run(id)
 db.prepare('DELETE FROM rules WHERE storage_key=?').run('tss.applied.'+id)
 db.prepare('DELETE FROM progress WHERE storage_key=?').run('tss.workspace.checks.'+id)
 }
 for(const c of list)db.prepare('INSERT INTO competitions VALUES (?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name').run(c.id,c.name)
 return
 }
 const id=k.slice(t==='rules'?12:21)
 if(!db.prepare('SELECT id FROM competitions WHERE id=?').get(id))return
 if(t==='rules'){
 db.prepare('DELETE FROM documents WHERE contest=?').run(id)
 for(const [source,d] of Object.entries(data||{})){
 db.prepare('INSERT INTO documents VALUES (?,?)').run(id,source)
 const insert=db.prepare('INSERT INTO entries VALUES (?,?,?,?,?,?)')
 ;(d.items||d.tasks||[]).forEach((x,i)=>insert.run(id,source,i,String(x.category||''),String(x.topic||x.title||''),JSON.stringify(x)))
 }
 }else{
 db.prepare('DELETE FROM completions WHERE contest=?').run(id)
 for(const task of data||[])db.prepare('INSERT OR IGNORE INTO completions VALUES (?,?)').run(id,String(task))
 }
 }
 return (t,k,v)=>{
 db.exec('BEGIN IMMEDIATE')
 try{
 if(v===null)db.prepare('DELETE FROM '+t+' WHERE storage_key=?').run(k)
 else db.prepare('INSERT OR REPLACE INTO '+t+' VALUES (?,?)').run(k,v)
 sync(t,k,v)
 db.exec('COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
 }
}
