import {blockedMove} from './layout.js';
import {dungeonAction,type Dungeon,type DungeonHistory} from './dungeon.js';
import type {SocialLife} from './social.js';
import {questAction,type QuestId,type QuestState} from './quests.js';
import {equipmentAction} from './equipment.js';
import {fight,type Vitals} from './combat.js';
import type {Psychology} from './psychology.js';
import type {Routine} from './ai.js';
export const classes = {
 knight:{name:'Şövalye',resource:'İrade',stats:[22,12,6,25,16,12,7]},
 warrior:{name:'Ağır Savaşçı',resource:'Öfke',stats:[34,9,4,26,8,14,5]},
 archer:{name:'Okçu',resource:'Odak',stats:[10,30,5,12,8,29,6]},
 mage:{name:'Savaş Büyücüsü',resource:'Mana',stats:[4,8,34,10,14,10,20]},
 assassin:{name:'Suikastçı',resource:'Enerji',stats:[14,31,5,10,5,29,6]},
 guard:{name:'Kara Muhafız',resource:'Direnç',stats:[20,6,5,35,21,8,5]},
 priest:{name:'Kadim Rahip',resource:'Öz',stats:[6,8,22,14,25,7,18]}
} as const;
export type ClassId=keyof typeof classes;
export const traits=['ambition','patience','sociability','courage','thrift','loyalty','curiosity','competitiveness','helpfulness','honesty','vindictiveness','empathy'] as const;
export const emotions=['anger','fear','joy','sadness','pride','envy','gratitude','hope'] as const;
type Agent={socialLife?:SocialLife,psychology?:Psychology,routine?:Routine,traits:Record<typeof traits[number],number>,emotions:Record<typeof emotions[number],number>,energy:number,motivation:number,online:boolean,relationships:Record<string,{trust:number,affinity:number,rivalry:number,grudge:number}>,memories:string[]};
export type Character={id:string,name:string,classId:ClassId,controller:'human'|'agent',level:number,xp:number,coins:number,inventory:Record<string,number>,equipment?:Partial<Record<'weapon'|'armor'|'accessory',string>>,zone:'fatih',x:number,y:number,revision:number,sequence:number,agent?:Agent,vitals?:Vitals,quests?:Partial<Record<QuestId,QuestState>>,reputation?:number,dungeon?:Dungeon,dungeonHistory?:DungeonHistory};
export function createCharacter(id:string,name:string,classId:ClassId,controller:Character['controller'],rng=Math.random):Character {
 if(!Object.hasOwn(classes,classId)||! /^[\p{L}\p{N} _-]{3,24}$/u.test(name)||!['human','agent'].includes(controller))throw Error('Invalid character');
 const c:Character={id,name,classId,controller,level:1,xp:0,coins:20,inventory:{[classId+'_starter']:1,linen:1},zone:'fatih',x:0,y:0,revision:0,sequence:0};
 if(controller==='agent')c.agent={traits:Object.fromEntries(traits.map(t=>[t,Math.floor(rng()*101)])) as Agent['traits'],emotions:Object.fromEntries(emotions.map(t=>[t,50])) as Agent['emotions'],energy:100,motivation:70,online:false,relationships:{},memories:[]};
 return c;
}
export function command(c:Character,input:unknown):Character {
 if(!input||typeof input!=='object')throw Error('Invalid command');
 const p=input as Record<string,unknown>;
 if(!Number.isSafeInteger(p.sequence)||p.sequence!==c.sequence+1)throw Error('Invalid sequence');
 if(c.agent&&!c.agent.online)throw Error('Offline agent');
 if(p.type==='dungeon')return {...dungeonAction(c,p.action),sequence:p.sequence as number,revision:c.revision+1};
 if(c.dungeon?.status==='active')throw Error('In dungeon');
 if(p.type==='quest')return {...questAction(c,p.action,p.target,p.choice),sequence:p.sequence as number,revision:c.revision+1};
 if(p.type==='equipment')return {...equipmentAction(c,p.action,p.target),sequence:p.sequence as number,revision:c.revision+1};
 if(p.type==='combat')return {...fight(c,p.action,p.target),sequence:p.sequence as number,revision:c.revision+1};
 if(c.vitals?.battle)throw Error('In battle');
 if(p.type!=='move')throw Error('Unsupported command');
 const {dx,dy}=p;if(typeof dx!=='number'||typeof dy!=='number'||!Number.isFinite(dx)||!Number.isFinite(dy)||Math.hypot(dx,dy)>1)throw Error('Invalid movement');
 const x=c.x+dx,y=c.y+dy;if(Math.abs(x)>50||Math.abs(y)>50)throw Error('Outside zone');
 if(blockedMove(c.x,c.y,x,y))throw Error('Building blocks movement');
 return {...c,x,y,sequence:p.sequence as number,revision:c.revision+1};
}
