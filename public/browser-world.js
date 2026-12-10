import {agentArena} from './engine/agentArena.js';
import {newArena} from './engine/arena.js';
import {agentGuild} from './engine/agentGuild.js';
import {items,recipes} from './engine/equipment.js';
import {bosses} from './engine/dungeon.js';
import {newField,fieldAction,fieldView} from './engine/realtime.js';
import {initialCity,advanceCity,cityView} from './engine/city.js';
import {quests} from './engine/quests.js';
import {emptyMarket,marketAction,agentMarket} from './engine/market.js';
import {createCharacter,command,classes} from './engine/core.js';
import {stepPopulation} from './engine/ai.js';
import {population} from './engine/world.js';
export {classes,quests,items,recipes,bosses};
export function browserWorld(initial={}, {random=Math.random}={}){
 let world=structuredClone(initial);const save=next=>{world=next};
 if(!Object.hasOwn(world,'@agents'))save({...world,'@agents':population()});
 if(!world['@arena'])save({...world,'@arena':newArena()});
 if(!world['@guilds'])save({...world,'@guilds':{guilds:[]}});
 if(!world['@market'])save({...world,'@market':emptyMarket()});
 if(!world['@city'])save({...world,'@city':initialCity()});
 if(!world['@field'])save({...world,'@field':newField()});
 const actors=()=>[...world['@agents'],...Object.entries(world).filter(([k])=>!k.startsWith('@')).map(([,v])=>v)];
 const merge=(result)=>({...Object.fromEntries(Object.entries(world).map(([k,v])=>[k,k.startsWith('@')?v:result.players.find(p=>p.id===v.id)??v])),'@agents':result.players.filter(p=>p.controller==='agent'),'@market':result.market});

 if(!world['@chat'])save({...world,'@chat':[]});
 const tick=(at)=>{const city=advanceCity(world['@city']);const social=agentGuild(stepPopulation(world['@agents'],random,city),world['@guilds']);const competition=agentArena(social.players,world['@arena'],at);save({...merge(agentMarket([...competition.players,...actors().filter(p=>p.controller==='human')],world['@market'])),'@guilds':social.state,'@arena':competition.arena,'@city':city,'@simulationAt':at})};

 const view=id=>{const c=world[id];if(!c)throw Error('Unauthorized');return [actors().filter(a=>a.id!==c.id&&(!a.agent||a.agent.online)).map(({id,name,classId,level,x,y,controller,equipment})=>({id,name,classId,level,x,y,controller,equipment})),cityView(world['@city']),c,fieldView(world['@field'],Date.now()),world['@market'],world['@chat']]};
 return {view,market:(id,p)=>{const c=world[id];if(!c||c.vitals?.battle||c.dungeon?.status==='active')throw Error('Trading unavailable');save(merge(marketAction(actors(),world['@market'],c.id,p)));return {character:world[id],market:world['@market']}},chat:(id,p)=>{const c=world[id],message=typeof p.message==='string'?p.message.trim():'';if(!c||!message||message.length>240||/[\\x00-\\x1f]/.test(message))throw Error('Invalid message');save({...world,'@chat':[...world['@chat'],{id:crypto.randomUUID(),author:c.name,actor:c.id,message,time:Date.now()}].slice(-100)});return world['@chat']},snapshot:()=>structuredClone(world),tick:(at=Date.now())=>{tick(at);return structuredClone(world)},create:(id,name,classId)=>{if(world[id])throw Error('Character exists');const actor=createCharacter(id,name,classId,'human');save({...world,[id]:actor});return actor},command:(id,p)=>{const c=world[id];if(!c||c.controller!=='human')throw Error('Character missing');if(p.type==='field'){const result=fieldAction(world['@field'],c,p,Date.now());save({...world,'@field':result.field,[id]:result.character});return result.character}if(world['@field'].active[c.id]||p.type==='combat')throw Error('Use field combat');const next=command(c,p);save({...world,[id]:next});return next}};
}
