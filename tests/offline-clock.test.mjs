import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {makeServer} from '../server.mjs';
test('offline simulation advances persisted clock and respects catchup cap',()=>{
 const dir=mkdtempSync(join(tmpdir(),'yl-clock-'));let now=1000000,s;
 const load=()=>JSON.parse(readFileSync(join(dir,'world.json'),'utf8'));
 try{
 s=makeServer(dir,{now:()=>now});s.emit('close');
 const initial=load();assert.equal(initial['@simulationAt'],now);
 now+=5*60000;
 s=makeServer(dir,{now:()=>now,maxCatchupTicks:2});s.emit('close');
 const after=load();assert.equal(after['@simulationAt'],now);
 assert.equal(after['@agents'].length,100);
 assert.notDeepEqual(after['@city'],initial['@city']);
 s=makeServer(dir,{now:()=>now});s.emit('close');
 assert.deepEqual(load()['@city'],after['@city']);
 }finally{s?.emit('close');rmSync(dir,{recursive:true,force:true})}
});
