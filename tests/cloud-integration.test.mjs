import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {startServer} from '../server.mjs';
test('cloud checkpoint restores character after local disk loss',async()=>{
 const root=mkdtempSync(join(tmpdir(),'yl-cloud-'));let snapshot=null,s;
 const storage={load:async()=>structuredClone(snapshot),save:async world=>{snapshot=structuredClone(world)}};
 try{
 s=await startServer({dir:join(root,'first'),storage,port:0});
 const url='http://127.0.0.1:'+s.address().port;
 const res=await fetch(url+'/character',{method:'POST',body:JSON.stringify({name:'Ayça',classId:'priest'})});
 assert.equal(res.status,201);const {token,character}=await res.json();
 await s.shutdown();s=null;
 s=await startServer({dir:join(root,'second'),storage,port:0});
 const restored=await fetch('http://127.0.0.1:'+s.address().port+'/character',{headers:{Authorization:'Bearer '+token}});
 assert.equal(restored.status,200);assert.equal((await restored.json()).id,character.id);
 }finally{if(s?.listening)await s.shutdown();rmSync(root,{recursive:true,force:true})}
});
test('failed cloud load prevents startup and writes',async()=>{
 let writes=0;
 await assert.rejects(startServer({storage:{load:async()=>{throw Error('offline')},save:async()=>{writes++}},port:0}),/offline/);
 assert.equal(writes,0);
});
