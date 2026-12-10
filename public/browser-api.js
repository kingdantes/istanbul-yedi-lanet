import {browserWorld,classes,quests,items,recipes,bosses} from './browser-world.js';
import {sharedStore} from './shared-store.js';
let connection;
async function store(){
 if(!connection)connection=(async()=>{
  const r=await fetch('/__/firebase/init.json',{cache:'no-store'});
  if(!r.ok)throw Error('Firebase yapılandırması bulunamadı.');
  const config=await r.json();
  if(!config.databaseURL)throw Error('Realtime Database adresi eksik.');
  return sharedStore(config.databaseURL);
 })().catch(e=>{connection=undefined;throw e});
 return connection;
}
export async function browserApi(path,body,token){
 if(path==='/classes')return classes;
 if(path==='/quests')return quests;
 if(path==='/catalog')return {items,recipes,bosses};
 if(path==='/auth/config')return {googleClientId:null};
 if(path==='/auth/logout')return {ok:true};
 const db=await store();
 const id=path==='/character'&&body?crypto.randomUUID():token;
 const at=Date.now();
 return db.transact(initial=>{
  const w=browserWorld(initial);
  let result,changed=false;
  if(path==='/character'&&body){result={token:id,character:w.create(id,body.name,body.classId)};changed=true}
  else {
   if(!id||!Object.hasOwn(initial,id)||initial[id].controller!=='human')throw Error('Unauthorized');
   if(path==='/sync'&&at-(initial['@simulationAt']??0)>=60000){w.tick(at);changed=true}
   if(path==='/character')result=w.snapshot()[id];
   else if(path==='/sync')result=w.view(id);
   else if(path==='/command'){result=w.command(id,body);changed=true}
   else if(path==='/market'){result=body?w.market(id,body):w.view(id)[4];changed=!!body}
   else if(path==='/chat'){result=body?w.chat(id,body):w.view(id)[5];changed=!!body}
   else throw Error('Unsupported browser operation');
  }
  return {next:changed?w.snapshot():undefined,result};
 });
}
