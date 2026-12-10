import test from 'node:test';import assert from 'node:assert/strict';import {classes,createCharacter,command} from '../dist/core.js';
for(const id of Object.keys(classes))test('Equal start '+id,()=>{const a=createCharacter('a','Ayça',id,'human'),b=createCharacter('b','Turgut',id,'agent');for(const k of ['level','xp','coins','inventory'])assert.deepEqual(a[k],b[k]);assert.equal(classes[id].stats.reduce((a,b)=>a+b),100)});
const c=createCharacter('a','Ayça','knight','human');
test('Movement and replay',()=>{const n=command(c,{type:'move',sequence:1,dx:1,dy:0});assert.equal(n.x,1);assert.throws(()=>command(n,{type:'move',sequence:1,dx:1,dy:0}));assert.equal(c.x,0)});
test('Invalid commands',()=>{for(const p of [{type:'move',sequence:1,dx:2,dy:0},{type:'move',sequence:1,dx:NaN,dy:0},{type:'grant',sequence:1},{type:'move',sequence:2,dx:1,dy:0}])assert.throws(()=>command(c,p));assert.throws(()=>createCharacter('a','Ayça','fake','human'))});
test('Offline agent',()=>assert.throws(()=>command(createCharacter('b','Turgut','priest','agent'),{type:'move',sequence:1,dx:1,dy:0})));
