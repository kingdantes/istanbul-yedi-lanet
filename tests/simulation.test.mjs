import test from 'node:test';
import assert from 'node:assert/strict';
import {population} from '../dist/world.js';
import {stepPopulation} from '../dist/ai.js';
import {agentGuild} from '../dist/agentGuild.js';
import {agentArena} from '../dist/agentArena.js';
import {newArena} from '../dist/arena.js';
import {agentMarket,emptyMarket} from '../dist/market.js';
import {initialCity,advanceCity} from '../dist/city.js';
test('100 agents survive 1440 integrated simulation ticks',()=>{
 let seed=271828;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 let players=population(rng),guilds={guilds:[]},arena=newArena(),market=emptyMarket(),city=initialCity();
 for(let i=0;i<1440;i++){
 city=advanceCity(city,rng);const social=agentGuild(stepPopulation(players,rng,city),guilds,rng);guilds=social.state;
 const competition=agentArena(social.players,arena,i*60000,rng);arena=competition.arena;
 const economy=agentMarket(competition.players,market);players=economy.players;market=economy.market;
 assert.equal(players.length,100);assert.equal(new Set(players.map(p=>p.id)).size,100);
 for(const p of players){assert.ok(Number.isSafeInteger(p.coins)&&p.coins>=0);assert.ok(p.level>=1&&p.level<=20);assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));assert.ok(p.agent.energy>=0&&p.agent.energy<=100);for(const n of Object.values(p.inventory))assert.ok(Number.isSafeInteger(n)&&n>0);}
 const members=guilds.guilds.flatMap(g=>{assert.equal(g.members[g.leader],'leader');assert.ok(Object.keys(g.members).length<=20);assert.ok(g.treasury>=0);return Object.keys(g.members)});
 assert.equal(new Set(members).size,members.length);
 }
 const levels=Object.fromEntries(Array.from({length:20},(_,i)=>[i+1,players.filter(p=>p.level===i+1).length]));
 const coins=players.map(p=>p.coins).sort((a,b)=>a-b);
 console.log('SIMULATION_REPORT '+JSON.stringify({ticks:1440,realMinutes:1440,gameMinutes:14400,levels,online:players.filter(p=>p.agent.online).length,coins:{min:coins[0],median:(coins[49]+coins[50])/2,max:coins[99],total:coins.reduce((a,b)=>a+b,0)},friendships:players.reduce((n,p)=>n+(p.agent.socialLife?.friends.length??0),0)/2,guilds:guilds.guilds.length,guildMembers:guilds.guilds.reduce((n,g)=>n+Object.keys(g.members).length,0),arenaDuels:arena.history.length,combatOutcomes:players.reduce((sum,p)=>{for(const h of Object.values(p.agent.routine?.combatHistory??{})){sum.wins+=h.wins;sum.losses+=h.losses;sum.retreats+=h.retreats}return sum},{wins:0,losses:0,retreats:0})}));
 assert.ok(players.some(p=>p.level>1),'At least one agent must progress');
});
