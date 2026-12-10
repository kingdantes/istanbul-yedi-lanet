import {dungeonAction,dungeonStrategy} from './dungeon.js';
import {createParty,invite,join,expedition} from './party.js';
import {blockedMove,venues,nextStep} from './layout.js';
import {cityView,type City} from './city.js';
import {converse,refreshFriends} from './social.js';
import {agentQuest} from './quests.js';
import {improve} from './equipment.js';
import {fight,vitals,maxHp,enemies,classSkills,type EnemyId} from './combat.js';
import {social} from './world.js';
import {reflect,remember} from './psychology.js';
import {command,classes,type Character} from './core.js';
export type Activity='offline'|'rest'|'explore'|'social'|'hunt';
export type Routine={activity:Activity,remaining:number,session:number,socialNeed:number,partner?:string,dungeonCooldown?:number,collectionGoal?:string,combatHistory?:Partial<Record<EnemyId,{wins:number,losses:number,retreats:number,level:number}>>};
const apply=(c:Character,n:Character)=>{const agent=c.agent;Object.assign(c,n);c.agent=agent;};
const clamp=(n:number)=>Math.max(0,Math.min(100,n));
export function chooseCombatAction(c:Character):'flee'|'skill'|'attack'{
 const v=c.vitals,b=v?.battle,a=c.agent;if(!v||!b||!a)return 'attack';
 const hp=v.hp/maxHp(c),enemy=enemies[b.enemy],risk=(100-a.traits.courage)/100;
 if(hp<.08+risk*.24+a.emotions.fear*.001&&b.hp>5)return 'flee';
 if(v.resource<classSkills[c.classId].cost)return 'attack';
 const power=classesPower(c),finish=b.hp<=power-enemy.armor;
 if(finish)return 'attack';
 if(c.classId==='priest'&&hp<.8)return 'skill';
 if(c.classId==='guard'||c.classId==='knight')return hp<.65||enemy.attack>=9?'skill':'attack';
 if(c.classId==='warrior'&&b.exposed)return 'attack';
 if(c.classId==='assassin'&&b.bleed)return 'attack';
 return v.resource>=40||b.hp>power*1.6||a.traits.competitiveness>75?'skill':'attack';
}
function classesPower(c:Character){const s=classes[c.classId].stats;return 5+(c.classId==='mage'||c.classId==='priest'?s[2]:c.classId==='archer'||c.classId==='assassin'?s[1]:s[0])*.5+c.level*2}
export function learnCombat(c:Character,enemy:EnemyId,outcome:'wins'|'losses'|'retreats'){
 const a=c.agent,r=a?.routine;if(!a||!r)return;
 const history=r.combatHistory??={};const h=history[enemy]??={wins:0,losses:0,retreats:0,level:c.level};if(h.level!==c.level){h.wins=0;h.losses=0;h.retreats=0;h.level=c.level}h[outcome]++;
 a.emotions.fear=clamp(a.emotions.fear+(outcome==='wins'?-4:outcome==='losses'?12:5));a.emotions.pride=clamp(a.emotions.pride+(outcome==='wins'?5:-3));a.motivation=clamp(a.motivation+(outcome==='wins'?3:-5));
}
export function chooseEnemy(c:Character):EnemyId{
 const h=c.agent?.routine?.combatHistory;const candidates=(Object.keys(enemies) as EnemyId[]).filter(id=>enemies[id].level<=c.level+1);
 const preferred=c.quests?.rat?.status==='active'&&c.quests.rat.progress<3?'rat':c.quests?.shade?.status==='active'&&c.quests.shade.progress<2?'shade':c.level>=3?'watcher':c.level>=2?'shade':'rat';
 const score=(id:EnemyId)=>{const m=h?.[id];const penalty=m?.level===c.level?Math.max(0,m.losses*4+m.retreats*2-m.wins):0;return (id===preferred?4:0)+enemies[id].level-penalty};
 return candidates.sort((a,b)=>score(b)-score(a))[0]??'rat';
}
export function stepPopulation(input:Character[],rng=Math.random,city?:City):Character[]{
 const climate=city?cityView(city):undefined;const next=input.map(c=>structuredClone(c));const met=new Set<string>(),grouped=new Set<string>();refreshFriends(next);
 for(const c of next){const a=c.agent;if(!a||grouped.has(c.id))continue;reflect(c);
 const r=a.routine??={activity:'offline',remaining:1+Math.floor(rng()*12),session:0,socialNeed:50};
 for(const k of Object.keys(a.emotions) as (keyof typeof a.emotions)[])a.emotions[k]+=(50-a.emotions[k])*.015;
 if(!a.online){a.energy=clamp(a.energy+8);r.remaining--;if(r.remaining<=0){a.online=true;r.session=6+Math.floor(rng()*30);r.activity='rest';r.remaining=0;}c.revision++;continue;}
 r.session--;r.remaining--;if(r.collectionGoal&&(c.inventory[r.collectionGoal]??0)>0){a.memories=[...a.memories,'collection-complete:'+r.collectionGoal].slice(-200);a.emotions.joy=clamp(a.emotions.joy+12);delete r.collectionGoal;}if(!r.collectionGoal&&c.level>=3&&a.traits.curiosity+a.traits.ambition>=125&&!((c.inventory.medusa_eye??0)>0))r.collectionGoal='medusa_eye';r.dungeonCooldown=Math.max(0,(r.dungeonCooldown??0)-1);r.socialNeed=clamp(r.socialNeed+2);
 if(r.session<=0||a.energy<8){if(c.dungeon?.status==='active')apply(c,dungeonAction(c,'retreat',rng));if(c.vitals?.battle)apply(c,fight(c,'flee'));a.online=false;r.activity='offline';r.remaining=6+Math.floor(rng()*36);delete r.partner;c.revision++;continue;}
 if(c.dungeon?.status==='active'){
 const action=vitals(c).hp<maxHp(c)*.15&&!c.dungeon.warning?'retreat':dungeonStrategy(c);
 apply(c,dungeonAction(c,action,rng));a.energy=clamp(a.energy-3);
 if(String(c.dungeon?.status)!=='active'){const won=String(c.dungeon?.status)==='complete';r.dungeonCooldown=won?12:24;a.emotions.joy=clamp(a.emotions.joy+(won?15:-8));a.emotions.fear=clamp(a.emotions.fear+(won?-8:12));a.motivation=clamp(a.motivation+(won?10:-8));a.memories=[...a.memories,'yerebatan:'+(won?'won':'failed')].slice(-200);r.activity='rest';r.remaining=3;}c.revision++;continue;
 }
 if(!c.vitals?.battle){const quest=r.socialNeed<85?agentQuest(c):undefined;if(quest){apply(c,quest);c.revision++;continue;}const improved=r.socialNeed<85?improve(c):undefined;if(improved){apply(c,improved);c.revision++;continue;}}
 if(!c.vitals?.battle&&c.level>=3&&r.session>=15&&a.energy>=65&&vitals(c).hp>=maxHp(c)*.85&&vitals(c).resource>=80&&!r.dungeonCooldown&&a.traits.courage+a.traits.ambition>=105&&rng()<(r.collectionGoal==='medusa_eye'?.20:.08)){apply(c,dungeonAction(c,'enter',rng));c.revision++;continue;}
 const eligible=next.filter(p=>p.id!==c.id&&p.agent?.online&&p.agent.routine?.activity!=='offline'&&(a.relationships[p.id]?.grudge??0)<25&&(p.agent.relationships[c.id]?.grudge??0)<25);
 if(!c.vitals?.battle&&(r.remaining<=0||a.energy<20||(r.activity==='social'&&!eligible.some(p=>p.id===r.partner)))){
 const scores:[Activity,number][]=[['rest',100-a.energy+(vitals(c).hp<25?100:0)],['hunt',a.traits.ambition*.6+a.traits.courage*.4+a.motivation*.3-(climate?.night? (100-a.traits.courage)*.4:0)],['explore',a.traits.curiosity*.5+a.motivation*.4-(climate?.weather==='rain'||climate?.weather==='snow'?35:0)],['social',eligible.length?r.socialNeed*.65+a.traits.sociability*.5:-100]];
 scores.sort((x,y)=>y[1]-x[1]);r.activity=scores[0]![0];r.remaining=2+Math.floor(rng()*4);delete r.partner;
 if(r.activity==='social'){eligible.sort((x,y)=>(a.relationships[y.id]?.affinity??0)-(a.relationships[x.id]?.affinity??0));r.partner=eligible[0]?.id;}}
 if(!c.vitals?.battle&&a.psychology?.goal==='reconcile'&&rng()<.15){
 const p=next.find(p=>p.id===a.psychology?.target&&p.id!==c.id&&p.agent?.online&&p.zone===c.zone&&!p.vitals?.battle&&p.dungeon?.status!=='active'&&Math.hypot(p.x-c.x,p.y-c.y)<=2);
 if(p&&p.agent&&!grouped.has(p.id)){
 const key=[c.id,p.id].sort().join('|');const rel=p.agent.relationships[c.id];
 if(!met.has(key)&&(a.relationships[p.id]?.grudge??0)>0){
 met.add(key);const acceptance=p.agent.traits.empathy*.6+(rel?.trust??0)*.25-p.agent.traits.vindictiveness*.3-(rel?.grudge??0)*.3;
 if(acceptance>=15){Object.assign(c,social(c,p,'apology'));Object.assign(p,social(p,c,'apology'));remember(c,p.id,'reconciled',55);remember(p,c.id,'reconciled',55);c.agent!.emotions.anger=clamp(c.agent!.emotions.anger-8);p.agent!.emotions.anger=clamp(p.agent!.emotions.anger-8);c.revision++;continue;}
 remember(c,p.id,'apology-rejected',25);
 }
 }
 }
 if(r.activity==='hunt'&&!c.vitals?.battle&&vitals(c).hp>=25&&a.energy>=25){
 const enemy=chooseEnemy(c),history=r.combatHistory?.[enemy];
 if((history?.losses??0)+(history?.retreats??0)>0||a.traits.sociability>75){
 const friend=eligible.filter(p=>!grouped.has(p.id)&&a.socialLife?.friends.includes(p.id)&&p.agent?.socialLife?.friends.includes(c.id)&&p.zone===c.zone&&Math.hypot(p.x-c.x,p.y-c.y)<=2&&!p.vitals?.battle&&!p.dungeon?.status?.includes('active')&&vitals(p).hp>=25&&p.agent!.energy>=25&&enemies[enemy].level<=p.level+1&&p.agent!.traits.helpfulness>=40).sort((x,y)=>(a.relationships[y.id]?.trust??0)-(a.relationships[x.id]?.trust??0))[0];
 if(friend){
 const party=join(invite(createParty(c),c.id,friend.id),friend.id),result=expedition(party,[c,friend],enemy,rng);
 for(const member of [c,friend]){const updated=result.players.find(p=>p.id===member.id)!;apply(member,updated);learnCombat(member,enemy,result.won&&vitals(member).hp>0?'wins':'losses');const ag=member.agent!;ag.energy=clamp(ag.energy-12);const other=member.id===c.id?friend:c;const rel=ag.relationships[other.id];if(rel&&result.won)rel.trust=clamp(rel.trust+3);ag.memories=[...ag.memories,'expedition:'+other.id+':'+enemy+':'+(result.won?'won':'lost')].slice(-200);grouped.add(member.id);}
 continue;
 }
 }
 }
 if(r.activity==='hunt'||c.vitals?.battle){r.activity='hunt';const v=vitals(c);if(v.battle){const enemy=v.battle.enemy,action=chooseCombatAction(c);apply(c,fight(c,action,undefined,rng));if(!c.vitals?.battle)learnCombat(c,enemy,action==='flee'?'retreats':c.vitals?.hp===0?'losses':'wins');}else if(v.hp<25)apply(c,fight(c,'rest'));else apply(c,fight(c,'engage',chooseEnemy(c),rng));a.energy=clamp(a.energy-4);}
 if(r.activity==='rest'){const target=vitals(c).hp<25?venues.healing:venues.inn;const d=Math.hypot(target.x-c.x,target.y-c.y);if(d>1&&a.energy>=15&&vitals(c).hp>=10){const n=nextStep(c,target);if(n)apply(c,command(c,{type:'move',sequence:c.sequence+1,dx:n.x-c.x,dy:n.y-c.y}));}apply(c,fight(c,'rest'));a.energy=clamp(a.energy+(Math.hypot(target.x-c.x,target.y-c.y)<=1?16:12));a.motivation=clamp(a.motivation+3);}
 if(r.activity==='explore'){a.energy=clamp(a.energy-5);const angle=rng()*Math.PI*2;const dx=Math.cos(angle)*.8,dy=Math.sin(angle)*.8;if(Math.abs(c.x+dx)<=50&&Math.abs(c.y+dy)<=50&&!blockedMove(c.x,c.y,c.x+dx,c.y+dy))Object.assign(c,command(c,{type:'move',sequence:c.sequence+1,dx,dy}));}
 if(r.activity==='social'&&!c.vitals?.battle){const friend=eligible.find(p=>p.id===r.partner&&p.zone===c.zone&&a.socialLife?.friends.includes(p.id)&&p.agent?.socialLife?.friends.includes(c.id)&&!p.vitals?.battle&&p.dungeon?.status!=='active');const pr=friend?.agent?.routine;if(friend&&pr&&a.energy>=25&&friend.agent!.energy>=25&&(pr.activity==='rest'||pr.activity==='social')&&(pr.partner===c.id||!pr.partner)){pr.activity='social';pr.partner=c.id;pr.remaining=Math.max(pr.remaining,8);r.remaining=Math.max(r.remaining,8);const target=venues.coffee;const d=Math.hypot(c.x-target.x,c.y-target.y);if(d>.65){const n=nextStep(c,target);if(n)apply(c,command(c,{type:'move',sequence:c.sequence+1,dx:n.x-c.x,dy:n.y-c.y}));a.energy=clamp(a.energy-2);}else if(Math.hypot(friend.x-target.x,friend.y-target.y)<=.65&&Math.hypot(friend.x-c.x,friend.y-c.y)<=1){const key=[c.id,friend.id].sort().join('|');if(!met.has(key)&&converse(c,friend)){met.add(key);a.emotions.joy=clamp(a.emotions.joy+3);a.memories=[...a.memories,'coffee:'+friend.id].slice(-200);r.remaining=2;pr.remaining=2;}}c.revision++;continue;}}
 if(r.activity==='social'){const p=eligible.find(p=>p.id===r.partner);if(p){const d=Math.hypot(p.x-c.x,p.y-c.y);if(d>1){const n=nextStep(c,p);if(n)apply(c,command(c,{type:'move',sequence:c.sequence+1,dx:n.x-c.x,dy:n.y-c.y}));a.energy=clamp(a.energy-2);}else{const key=[c.id,p.id].sort().join('|');if(!met.has(key)&&converse(c,p))met.add(key);}}}
 c.revision++;
 }return next;
}
