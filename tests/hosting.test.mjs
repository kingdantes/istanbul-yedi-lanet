import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {makeServer} from '../server.mjs';
test('Firebase origin is allowed, unrelated origins are denied',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'yl-hosting-'));
 const previous=process.env.GAME_WEB_ORIGIN;
 const origin='https://istanbul-yedi-lanet.web.app';
 process.env.GAME_WEB_ORIGIN=origin;
 const s=makeServer(dir);
 try{
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+s.address().port;
 const good=await fetch(url+'/command',{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'authorization,content-type'}});
 assert.equal(good.status,204);
 assert.equal(good.headers.get('access-control-allow-origin'),origin);
 const bad=await fetch(url+'/command',{method:'OPTIONS',headers:{Origin:'https://example.org'}});
 assert.equal(bad.status,403);
 assert.equal(bad.headers.get('access-control-allow-origin'),null);
 const config=await fetch(url+'/api-config.js');
 assert.equal(await config.text(),'export const apiOrigin="";');
 }finally{
 await new Promise(r=>s.close(r));
 if(previous===undefined)delete process.env.GAME_WEB_ORIGIN;else process.env.GAME_WEB_ORIGIN=previous;
 rmSync(dir,{recursive:true,force:true});
 }
});
