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
 if(g.leader===c.id&&Object.keys(g.members).length<20&&g.invites.length<40){
 const friend=players.find(p=>p.agent?.online&&a.socialLife?.friends.includes(p.id)&&(a.relationships[p.id]?.trust??0)>=10&&!g.invites.includes(p.id)&&!guilds.guilds.some(x=>Object.hasOwn(x.members,p.id)));
 if(friend){apply(c,{type:'invite',target:friend.id});continue}
 const officer=Object.keys(g.members).find(id=>g.members[id]==='member'&&(a.relationships[id]?.trust??0)>=30);
 if(officer&&Object.values(g.members).filter(role=>role==='officer').length<3){apply(c,{type:'promote',target:officer});continue}
 }
 if(c.coins>=100&&a.traits.loyalty>=65&&rng()<.05)apply(c,{type:'donate',amount:5});
 }
 return {players,state:guilds};
}
