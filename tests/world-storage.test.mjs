import test from 'node:test';
import assert from 'node:assert/strict';
import {firebaseStorage} from '../scripts/world-storage.mjs';
test('private snapshot roundtrip uses server authorization and preserves arbitrary world keys',async()=>{
 let stored=null;
 const adapter=firebaseStorage({databaseURL:'https://example-default-rtdb.firebaseio.com',auth:{getAccessToken:async()=> 'test-token'},request:async(url,options)=>{
 assert.equal(url,'https://example-default-rtdb.firebaseio.com/privateWorld/snapshot.json');
 assert.equal(options.headers.Authorization,'Bearer test-token');
 if(options.method==='PUT')stored=JSON.parse(options.body);
 return new Response(JSON.stringify(stored));
 }});
 assert.equal(await adapter.load(),null);
 const world={'@agents':[{id:'ai-1',name:'Ayça'}],'@sessions':{},'a.b':{level:3}};
 await adapter.save(world);assert.deepEqual(await adapter.load(),world);
});
test('storage rejects unauthorized responses instead of returning an empty world',async()=>{
 const adapter=firebaseStorage({databaseURL:'https://example.firebaseio.com',auth:{getAccessToken:async()=> 'test-token'},request:async()=>new Response('{}',{status:403})});
 await assert.rejects(adapter.load(),/403/);
});
