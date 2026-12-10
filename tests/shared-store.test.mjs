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

test('two players share one persistent population and chat',async()=>{
 const {browserWorld,classes}=await import('../public/browser-world.js');
 let version=0,data=null;
 const request=async(url,options)=>{
  if(options.method!=='PUT')return new Response(JSON.stringify(data),{headers:{etag:'"'+version+'"'}});
  if(options.headers['If-Match']!=='"'+version+'"')return new Response(null,{status:412});
  data=JSON.parse(options.body);version++;return new Response('{}');
 };
 const a=sharedStore('https://example.firebaseio.com',request),b=sharedStore('https://example.firebaseio.com',request);
 const cls=Object.keys(classes)[0];
 const create=(id,name)=>initial=>{const w=browserWorld(initial);w.create(id,name,cls);return {next:w.snapshot(),result:true}};
 await Promise.all([a.transact(create('player-a','Eren')),b.transact(create('player-b','Deniz'))]);
 await a.transact(initial=>{const w=browserWorld(initial);w.tick(60000);return {next:w.snapshot(),result:true}});
 const snapshot=(await b.read()).world;
 assert.equal(snapshot['@agents'].length,100);
 assert.equal(snapshot['@simulationAt'],60000);
 assert.equal(snapshot['player-a'].name,'Eren');
 assert.equal(snapshot['player-b'].name,'Deniz');
 assert.ok(browserWorld(snapshot).view('player-b')[0].some(p=>p.id==='player-a'));
});
