import {guildAction,type GuildState,type GuildAction} from './guild.js';
import type {Character} from './core.js';
export function agentGuild(input:Character[],state:GuildState,rng=Math.random){
 const players=structuredClone(input);let guilds=structuredClone(state);
 const apply=(c:Character,action:GuildAction)=>{const result=guildAction(guilds,c,action);guilds=result.state;Object.assign(c,result.player)};
 for(const c of players){const a=c.agent;if(!a?.online||c.vitals?.battle||c.dungeon?.status==='active')continue;
 const g=guilds.guilds.find(g=>Object.hasOwn(g.members,c.id));
 if(!g){
 const offer=guilds.guilds.filter(g=>g.invites.includes(c.id)&&Object.keys(g.members).length<20&&(a.relationships[g.leader]?.trust??0)>=10).sort((x,y)=>(a.relationships[y.leader]?.trust??0)-(a.relationships[x.leader]?.trust??0))[0];
 if(offer){apply(c,{type:'join',id:offer.id});continue}
 if(c.level>=3&&c.coins>=70&&a.traits.ambition>=75&&a.traits.sociability>=50&&a.socialLife?.friends.length&&rng()<.08){const id='guild-'+c.id;const name='Ocak '+c.id.slice(-20);if(!guilds.guilds.some(g=>g.id===id||g.name===name))apply(c,{type:'found',id,name});}
 continue;
 }
 if(g.leader!==c.id){
 const tie=a.relationships[g.leader];const peers=Object.keys(g.members).filter(id=>id!==c.id).map(id=>a.relationships[id]).filter(t=>t!==undefined);
 const tension=peers.length?peers.reduce((sum,t)=>sum+t.grudge,0)/peers.length:0;
 const dissatisfaction=(tie?.grudge??0)*.7+tension*.3+a.emotions.anger*.2-a.traits.loyalty*.35-(tie?.trust??0)*.3;
 if(dissatisfaction>=25&&rng()<.2){apply(c,{type:'leave'});c.agent!.memories=[...c.agent!.memories,'guild-left:'+g.id].slice(-200);continue;}
 }
 if(g.leader===c.id&&Object.keys(g.members).length>1&&a.motivation<15&&rng()<.05){apply(c,{type:'leave'});c.agent!.memories=[...c.agent!.memories,'guild-resigned:'+g.id].slice(-200);continue;}
 if(g.leader===c.id&&Object.keys(g.members).length<20&&g.invites.length<40){
 const friend=players.find(p=>p.agent?.online&&a.socialLife?.friends.includes(p.id)&&(a.relationships[p.id]?.trust??0)>=10&&!g.invites.includes(p.id)&&!guilds.guilds.some(x=>Object.hasOwn(x.members,p.id)));
 if(friend){apply(c,{type:'invite',target:friend.id});continue}
 const officer=Object.keys(g.members).find(id=>g.members[id]==='member'&&(a.relationships[id]?.trust??0)>=30);
 if(officer&&Object.values(g.members).filter(role=>role==='officer').length<3){apply(c,{type:'promote',target:officer});continue}
 }
 if(g.leader===c.id&&rng()<.12){
 const other=guilds.guilds.filter(x=>x.id!==g.id).sort((x,y)=>x.id.localeCompare(y.id));
 for(const rival of other){
 const ties=players.filter(p=>Object.hasOwn(g.members,p.id)).flatMap(p=>Object.keys(rival.members).map(id=>p.agent?.relationships[id]).filter(t=>t!==undefined));
 if(!ties.length)continue;
 const hostility=ties.reduce((sum,t)=>sum+t.grudge+t.rivalry*.5,0)/ties.length;
 const trust=ties.reduce((sum,t)=>sum+t.trust+t.affinity*.5,0)/ties.length;
 const current=g.relations[rival.id]??'neutral';
 const stance=hostility>=35&&hostility>trust?'rival':trust>=35&&hostility<15?'allied':current==='rival'&&hostility<15||current==='allied'&&hostility>=25?'neutral':current;
 if(stance!==current){apply(c,{type:'relation',target:rival.id,stance});break}
 }
 }
 if(c.coins>=100&&a.traits.loyalty>=65&&rng()<.05)apply(c,{type:'donate',amount:5});
 }
 return {players,state:guilds};
}
