import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {makeServer} from '../server.mjs';
test('Google account sessions isolate characters and support revocation',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'yl-auth-'));
 const server=makeServer(dir,{googleClientId:'test-client',verifyGoogle:async(credential,audience)=>{assert.equal(audience,'test-client');if(!['alice','bob'].includes(credential))throw Error('invalid');return {sub:credential}}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 async function req(path,body,token){const r=await fetch(base+path,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,data:await r.json()}}
 try{
 assert.equal((await req('/character',{name:'Alfa Alice',classId:'knight'})).status,401);
 assert.equal((await req('/auth/google',{credential:'invalid'})).status,401);
 const a=await req('/auth/google',{credential:'alice'});assert.equal(a.status,200);assert.equal(a.data.character,null);
 const created=await req('/character',{name:'Alfa Alice',classId:'knight'},a.data.token);assert.equal(created.status,201);
 const b=await req('/auth/google',{credential:'alice'});assert.equal(b.data.character.id,created.data.character.id);assert.notEqual(a.data.token,b.data.token);
 assert.equal((await req('/character',{name:'Duplicate',classId:'knight'},b.data.token)).status,409);
 const other=await req('/auth/google',{credential:'bob'});assert.equal(other.data.character,null);
 assert.equal((await req('/character',undefined,other.data.token)).status,401);
 await req('/auth/logout',{},a.data.token);
 assert.equal((await req('/character',undefined,a.data.token)).status,401);
 assert.equal((await req('/character',undefined,b.data.token)).status,200);
 }finally{await new Promise(resolve=>server.close(resolve));await rm(dir,{recursive:true,force:true})}
});
