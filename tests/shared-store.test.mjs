import test from 'node:test';
import assert from 'node:assert/strict';
import {sharedStore} from '../public/shared-store.js';
test('concurrent clients retry without losing world updates',async()=>{
 let version=0,data=null;
 const request=async(url,options)=>{
  if(options.method!=='PUT')return new Response(JSON.stringify(data),{headers:{etag:'"'+version+'"'}});
  if(options.headers['If-Match']!=='"'+version+'"')return new Response(null,{status:412});
  data=JSON.parse(options.body);version++;return new Response('{}');
 };
 const a=sharedStore('https://example.firebaseio.com',request),b=sharedStore('https://example.firebaseio.com',request);
 const increment=w=>({next:{count:(w.count??0)+1,empty:[],object:{}},result:true});
 await Promise.all([a.transact(increment),b.transact(increment)]);
 assert.deepEqual((await a.read()).world,{count:2,empty:[],object:{}});
});
