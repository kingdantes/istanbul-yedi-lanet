import test from 'node:test';
import assert from 'node:assert/strict';
import {firebaseSnapshot} from '../src/cloud-save.mjs';
test('snapshot uses authenticated private endpoint and preserves keys',async()=>{
 const calls=[];const store=firebaseSnapshot({databaseURL:'https://example.firebaseio.com',auth:{getAccessToken:async()=> 'test-token'},request:async(url,opts)=>{calls.push({url:String(url),opts});return {ok:true,json:async()=>({payload:'{}'})}}});
 await store.load();await store.save({'@agents':[], 'a.b':1});
 assert.equal(calls[0].url,'https://example.firebaseio.com/privateWorld.json');
 assert.equal(calls[1].opts.headers.Authorization,'Bearer test-token');
 assert.deepEqual(JSON.parse(JSON.parse(calls[1].opts.body).payload),{'@agents':[], 'a.b':1});
});
test('snapshot rejects arbitrary hosts and failed requests',async()=>{
 assert.throws(()=>firebaseSnapshot({databaseURL:'https://example.org'}));
 const store=firebaseSnapshot({databaseURL:'https://example.firebaseio.com',auth:{getAccessToken:async()=> 'test'},request:async()=>({ok:false,status:403})});
 await assert.rejects(store.load(),/403/);
});
