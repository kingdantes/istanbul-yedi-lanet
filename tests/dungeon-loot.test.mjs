import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacter} from '../dist/core.js';
import {dungeonAction} from '../dist/dungeon.js';
test('boss rewards are rolled once on victory',()=>{
 const c=createCharacter('p','Player','knight','human');c.level=5;
 const entered=dungeonAction(c,'enter');entered.dungeon.hp=1;
 const won=dungeonAction(entered,'attack',()=>0);
 assert.equal(won.inventory.rusted_guard_mail,1);assert.equal(won.dungeon.room,1);
 const missed=dungeonAction(entered,'attack',()=>.99);
 assert.equal(missed.inventory.rusted_guard_mail,undefined);
 won.dungeon.hp=1;const second=dungeonAction(won,'attack',()=>0);
 assert.equal(second.inventory.rusted_guard_mail,1);assert.equal(second.inventory.echo_charm,1);
 second.dungeon.hp=1;const final=dungeonAction(second,'attack',()=>0);
 assert.equal(final.inventory.medusa_eye,1);assert.equal(final.inventory.cistern_blade,1);
 assert.throws(()=>dungeonAction(final,'attack'));
});
