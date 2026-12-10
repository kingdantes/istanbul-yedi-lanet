import test from 'node:test';
import assert from 'node:assert/strict';
import {nextStep,blockedMove} from '../dist/layout.js';
test('route around Han',()=>{let p={x:3,y:2};const goal={x:3,y:6};for(let i=0;i<80&&Math.hypot(p.x-goal.x,p.y-goal.y)>.1;i++){const n=nextStep(p,goal);assert.ok(n);assert.ok(!blockedMove(p.x,p.y,n.x,n.y));assert.ok(Math.hypot(n.x-p.x,n.y-p.y)<=.800001);p=n;}assert.ok(Math.hypot(p.x-goal.x,p.y-goal.y)<=.1);});
