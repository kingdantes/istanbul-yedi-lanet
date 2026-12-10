import {fight,enemies,type EnemyId} from './combat.js';
import type {Character} from './core.js';
export const spawns=[{id:'rat-1',enemy:'rat',x:0,y:2},{id:'rat-2',enemy:'rat',x:2,y:0},{id:'shade-1',enemy:'shade',x:0,y:7},{id:'watcher-1',enemy:'watcher',x:10,y:0}] as const;
export type Encounter={owner:string,spawn:string,next:number};
export type Field={active:Record<string,Encounter>,respawn:Record<string,number>};
export const newField=():Field=>({active:{},respawn:{}});
export function fieldAction(input:Field,actor:Character,p:Record<string,unknown>,now:number,rng=Math.random){
 const f=structuredClone(input);let c=structuredClone(actor);const a=p.action;const existing=f.active[c.id];
 if(c.dungeon?.status==='active'||p.sequence!==c.sequence+1)throw Error('Invalid sequence or dungeon');
 if(a==='engage') {const s=spawns.find(s=>s.id===p.target);if(!s||existing||Math.hypot(c.x-s.x,c.y-s.y)>2.1||(f.respawn[s.id]??0)>now||Object.values(f.active).some(e=>e.spawn===s.id))throw Error('Target unavailable');c=fight(c,'engage',s.enemy,rng);f.active[c.id]={owner:c.id,spawn:s.id,next:now};}
 else if(a==='rest'){if(existing)throw Error('In combat');c=fight(c,'rest',undefined,rng);}
 else {if(!existing||!['attack','skill','flee'].includes(String(a)))throw Error('No encounter');if(a!=='flee'&&now<existing.next)throw Error('Cooldown');c=fight(c,a,undefined,rng);if(!c.vitals?.battle){delete f.active[c.id];f.respawn[existing.spawn]=now+15000;}else existing.next=now+(a==='skill'?1800:900);}
 c.sequence++;c.revision++;return {field:f,character:c};
}
export function fieldView(f:Field,now:number){return spawns.map(s=>({...s,name:enemies[s.enemy as EnemyId].name,available:(f.respawn[s.id]??0)<=now&&!Object.values(f.active).some(e=>e.spawn===s.id)}));}
