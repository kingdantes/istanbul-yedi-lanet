import {test} from 'node:test';import assert from 'node:assert/strict';import {blocked,blockedMove,buildings} from '../dist/layout.js';
test('shared layout blocks buildings and keeps spawn clear',()=>{assert.equal(blocked(0,0),false);for(const b of buildings)assert.equal(blocked(b.x,b.y),true);assert.equal(blockedMove(3,2,3,3),true);assert.equal(blockedMove(0,0,1,0),false)});
