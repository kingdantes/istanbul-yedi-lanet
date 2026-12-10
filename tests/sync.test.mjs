import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {makeServer} from '../server.mjs';
test('sync requires authentication and matches individual world endpoints',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'yl-sync-'));const s=makeServer(dir);
 try{
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+s.address().port;
 assert.equal((await fetch(url+'/sync')).status,401);
 const res=await fetch(url+'/character',{method:'POST',body:JSON.stringify({name:'Ayça',classId:'priest'})});
 assert.equal(res.status,201);
 const {token}=await res.json();
 const get=async path=>{const r=await fetch(url+path,{headers:{Authorization:'Bearer '+token}});assert.equal(r.status,200);return r.json()};
 const combined=await get('/sync');
 assert.equal(combined.length,6);
 for(const [i,path] of ['/scene','/city','/character','/field','/market','/chat'].entries())assert.deepEqual(combined[i],await get(path));
 }finally{await new Promise(r=>s.close(r));rmSync(dir,{recursive:true,force:true})}
});
