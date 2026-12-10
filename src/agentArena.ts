import {duel,type Arena} from './arena.js';
import {remember} from './psychology.js';
import type {Character} from './core.js';
export function agentArena(input:Character[],initial:Arena,now:number,rng=Math.random){
 const players=structuredClone(input);let arena=structuredClone(initial);const used=new Set<string>();
 const eligible=(c:Character)=>!!c.agent?.online&&c.level>=3&&!c.vitals?.battle&&c.vitals?.hp!==0&&c.dungeon?.status!=='active'&&c.agent.energy>=25&&!used.has(c.id);
 for(const c of players){if(!eligible(c)||c.agent?.psychology?.goal!=='revenge')continue;
 const a=c.agent,p=a.psychology!,target=players.find(x=>x.id===p.target);
 if(!target||target.id===c.id||!eligible(target)||Math.abs(c.level-target.level)>2)continue;
 const key=JSON.stringify([c.id,target.id].sort());if(Object.hasOwn(arena.last,key)&&now-arena.last[key]!<3600000)continue;
 if(rng()>=.1)continue;
 const t=target.agent!;const willingness=t.traits.courage*.4+t.traits.competitiveness*.4-t.emotions.fear*.3+(t.relationships[c.id]?.rivalry??0)*.2;
 if(willingness<35){remember(c,target.id,'duel-declined',15);used.add(c.id);continue;}
 const result=duel(arena,c,target,[c.id,target.id],now,rng);arena=result.arena;
 for(const member of [c,target]){Object.assign(member,result.players.find(x=>x.id===member.id)!);member.agent!.energy=Math.max(0,member.agent!.energy-10);member.revision++;remember(member,member.id===c.id?target.id:c.id,result.winner===member.id?'arena-win':result.winner===null?'arena-draw':'arena-loss',45);used.add(member.id);}
 }
 return {players,arena};
}
