import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,cpSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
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
 const dir=mkdtempSync(join(tmpdir(),'yl-shared-'));
 try {
 writeFileSync(join(dir,'package.json'),'{"type":"module"}');
 cpSync('dist',join(dir,'engine'),{recursive:true});
 cpSync('public/browser-world.js',join(dir,'browser-world.js'));
 const {browserWorld,classes}=await import(pathToFileURL(join(dir,'browser-world.js')).href);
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
 await a.transact(initial=>{const w=browserWorld(initial);w.chat('player-a',{message:'Merhaba'});return {next:w.snapshot(),result:true}});
 assert.equal(browserWorld((await b.read()).world).view('player-b')[5].at(-1).message,'Merhaba');
 } finally {rmSync(dir,{recursive:true,force:true})}
});
