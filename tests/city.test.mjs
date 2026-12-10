import test from 'node:test';import assert from 'node:assert/strict';import {initialCity,advanceCity,cityView} from '../dist/city.js';
test('city clock rolls over and shops close at night',()=>{assert.equal(cityView(initialCity()).shops.smith,true);const c=advanceCity({minute:1430,weather:'clear'},()=>0);assert.equal(cityView(c).day,1);assert.equal(cityView(c).night,true);assert.equal(cityView(c).shops.smith,false);});
test('winter snow and danger',()=>{const c=advanceCity({minute:270*1440+170,weather:'clear'},()=>.99);assert.equal(c.weather,'snow');assert.equal(cityView(c).danger,4);});
test('weather persists between boundaries and clock is immutable',()=>{const c={minute:480,weather:'rain'};assert.deepEqual(advanceCity(c),{minute:490,weather:'rain'});assert.equal(c.minute,480);});
