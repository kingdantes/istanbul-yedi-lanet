import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,cpSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
test('browser runtime preserves population and character across snapshots',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'yl-browser-'));
 try{
 writeFileSync(join(dir,'package.json'),'{"type":"module"}');
 cpSync('dist',join(dir,'engine'),{recursive:true});
 cpSync('public/browser-world.js',join(dir,'browser-world.js'));
 const {browserWorld}=await import(pathToFileURL(join(dir,'browser-world.js')).href);
 const world=browserWorld();assert.equal(world.snapshot()['@agents'].length,100);
 const actor=world.create('human-test','Eren','knight');
 world.tick(60000);
 const saved=world.snapshot();assert.equal(saved['@simulationAt'],60000);
 assert.equal(browserWorld(saved).snapshot()['human-test'].id,actor.id);
 assert.equal(saved['@agents'].length,100);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
