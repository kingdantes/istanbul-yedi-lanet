import {browserWorld,classes,quests,items,recipes,bosses} from './browser-world.js';
const key='yl-browser-world-v1';
let engine;
function load(){if(!engine){const raw=localStorage.getItem(key);engine=browserWorld(raw?JSON.parse(raw):{})}return engine}
function persist(){localStorage.setItem(key,JSON.stringify(engine.snapshot()))}
export async function browserApi(path,body,token){
 if(path==='/classes')return classes;
 if(path==='/quests')return quests;
 if(path==='/catalog')return {items,recipes,bosses};
 if(path==='/auth/config')return {googleClientId:null};
 if(path==='/auth/logout')return {ok:true};
 const w=load();
 if(path==='/character'&&body){const id=crypto.randomUUID();const character=w.create(id,body.name,body.classId);persist();return {token:id,character}}
 if(path==='/character') {const c=w.snapshot()[token];if(!c)throw Error('Unauthorized');return c}
 if(path==='/sync')return w.view(token);
 let result;
 if(path==='/command')result=w.command(token,body);
 else if(path==='/market')result=body?w.market(token,body):w.view(token)[4];
 else if(path==='/chat')result=body?w.chat(token,body):w.view(token)[5];
 else throw Error('Unsupported browser operation');
 if(body)persist();return result;
}
setInterval(()=>{if(engine&&!document.hidden&&localStorage.getItem('yl-token')){engine.tick();persist()}},60000);
