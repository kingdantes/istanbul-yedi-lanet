import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/core.js';
import {emptyMarket,marketAction} from '../dist/market.js';
test('listing last item removes empty inventory stack and cancellation restores it',()=>{
 const c=createCharacter('seller','Seller','knight','human');
 const listed=marketAction([c],emptyMarket(),c.id,{action:'list',item:'linen',count:1,price:4});
 assert.equal(Object.hasOwn(listed.players[0].inventory,'linen'),false);
 const cancelled=marketAction(listed.players,listed.market,c.id,{action:'cancel',id:listed.market.listings[0].id});
 assert.equal(cancelled.players[0].inventory.linen,1);
 assert.equal(cancelled.market.listings.length,0);
});
