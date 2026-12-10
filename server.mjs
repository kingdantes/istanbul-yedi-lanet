import {firebaseStorage} from './scripts/world-storage.mjs';
import {agentArena} from './dist/agentArena.js';
import {newArena} from './dist/arena.js';
import {agentGuild} from './dist/agentGuild.js';
import {items,recipes} from './dist/equipment.js';
import {bosses} from './dist/dungeon.js';
import {newField,fieldAction,fieldView} from './dist/realtime.js';
import {initialCity,advanceCity,cityView} from './dist/city.js';
import {quests} from './dist/quests.js';
import {emptyMarket,marketAction,agentMarket} from './dist/market.js';
import {OAuth2Client} from 'google-auth-library';
import {createServer} from 'node:http';
import {randomUUID,createHash} from 'node:crypto';
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {createCharacter,command,classes} from './dist/core.js';
import {stepPopulation} from './dist/ai.js';
import {population} from './dist/world.js';
const google=new OAuth2Client();
async function verifyGoogleIdentity(credential,audience){const ticket=await google.verifyIdToken({idToken:credential,audience});return ticket.getPayload()}
const digest=t=>createHash('sha256').update(t).digest('hex');
export function makeServer(dir, {googleClientId=process.env.GOOGLE_CLIENT_ID, verifyGoogle=verifyGoogleIdentity, initialWorld, onSave=()=>{}, now=Date.now, maxCatchupTicks=120}={}){
 mkdirSync(dir,{recursive:true});const file=dir+'/world.json';let world={};try{world=JSON.parse(readFileSync(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
 if(initialWorld!==undefined){if(!initialWorld||typeof initialWorld!=='object'||Array.isArray(initialWorld))throw Error('Invalid initial world');world=initialWorld}
 const save=(next)=>{writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600});renameSync(file+'.tmp',file);world=next;onSave(next)};
 const legacy=Object.keys(world).filter(k=>/^[a-f0-9-]{36}$/i.test(k));if(legacy.length){const next={...world};for(const k of legacy){next[digest(k)]=next[k];delete next[k]}save(next)}
 if(!Object.hasOwn(world,'@agents'))save({...world,'@agents':population()});
 if(!world['@arena'])save({...world,'@arena':newArena()});
 if(!world['@guilds'])save({...world,'@guilds':{guilds:[]}});
 if(!world['@market'])save({...world,'@market':emptyMarket()});
 if(!world['@city'])save({...world,'@city':initialCity()});
 if(!world['@field'])save({...world,'@field':newField()});
 const actors=()=>[...world['@agents'],...Object.entries(world).filter(([k])=>!k.startsWith('@')).map(([,v])=>v)];
 const merge=(result)=>({...Object.fromEntries(Object.entries(world).map(([k,v])=>[k,k.startsWith('@')?v:result.players.find(p=>p.id===v.id)??v])),'@agents':result.players.filter(p=>p.controller==='agent'),'@market':result.market});
 const last=new Map(), chatLast=new Map();
 if(!world['@chat'])save({...world,'@chat':[]});
 const server=createServer(async(req,res)=>{res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');const origin=req.headers.origin;const allowed=process.env.GAME_WEB_ORIGIN;if(origin&&allowed&&origin===allowed){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');}if(req.method==='OPTIONS'){res.statusCode=origin===allowed&&allowed?204:403;return res.end()}if(req.method==='GET'&&req.url==='/api-config.js'){res.setHeader('Content-Type','text/javascript');return res.end('export const apiOrigin="";')}const send=(status,data)=>{res.statusCode=status;res.end(JSON.stringify(data))};try{
 if(req.method==='GET'&&/^\/assets\/characters\/(knight|warrior|archer|mage|assassin|guard|priest)\.glb$/.test(req.url)){try{const data=readFileSync(new URL('./public'+req.url,import.meta.url));res.setHeader('Content-Type','model/gltf-binary');return res.end(data)}catch{return send(404,{error:'Character model unavailable'})}}
 if(req.method==='GET'&&req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(readFileSync(new URL('./public/index.html',import.meta.url)));}
 if(req.method==='GET'&&['/scene.js','/layout.js','/vendor/babylon.js','/vendor/babylonjs.loaders.min.js'].includes(req.url)){try{const path=req.url==='/layout.js'?'./dist/layout.js':req.url==='/scene.js'?'./public/scene.js':req.url==='/vendor/babylonjs.loaders.min.js'?'./node_modules/babylonjs-loaders/babylonjs.loaders.min.js':'./node_modules/babylonjs/babylon.js';const data=readFileSync(new URL(path,import.meta.url));res.setHeader('Content-Type','text/javascript');return res.end(data)}catch{return send(404,{error:'3D dependency unavailable'})}}
 if(req.method==='GET'&&req.url==='/health')return send(200,{ok:true});
 if(req.method==='GET'&&req.url==='/city')return send(200,cityView(world['@city']));
 if(req.method==='GET'&&req.url==='/catalog')return send(200,{items,recipes,bosses});
 if(req.method==='GET'&&req.url==='/quests')return send(200,quests);
 if(req.method==='GET'&&req.url==='/classes')return send(200,classes);
 if(req.method==='GET'&&req.url==='/auth/config')return send(200,{googleClientId:googleClientId||null});
 const rawToken=req.headers.authorization?.match(/^Bearer ([a-f0-9-]{36})$/i)?.[1];const sessionKey=rawToken?digest(rawToken):null;const session=sessionKey&&world['@sessions']?.[sessionKey];const token=session?(session.expires>Date.now()?session.actor:null):(googleClientId?null:sessionKey);let c=token&&Object.hasOwn(world,token)?world[token]:null;
 if(req.method==='GET'&&req.url==='/sync')return c?send(200,[actors().filter(a=>a.id!==c.id&&(!a.agent||a.agent.online)).map(({id,name,classId,level,x,y,controller,equipment})=>({id,name,classId,level,x,y,controller,equipment})),cityView(world['@city']),c,fieldView(world['@field'],Date.now()),world['@market'],world['@chat']]):send(401,{error:'Unauthorized'});
 if(req.method==='GET'&&req.url==='/field')return c?send(200,fieldView(world['@field'],Date.now())):send(401,{error:'Unauthorized'});
 if(req.method==='GET'&&req.url==='/scene')return c?send(200,actors().filter(a=>a.id!==c.id&&(!a.agent||a.agent.online)).map(({id,name,classId,level,x,y,controller,equipment})=>({id,name,classId,level,x,y,controller,equipment}))):send(401,{error:'Unauthorized'});
 if(req.method==='GET'&&req.url==='/population')return c?send(200,world['@agents'].map(({id,name,classId,level})=>({id,name,classId,level}))):send(401,{error:'Unauthorized'});
 if(req.method==='GET'&&req.url==='/chat')return c?send(200,world['@chat']):send(401,{error:'Unauthorized'});
 if(req.method==='GET'&&req.url==='/arena')return c?send(200,world['@arena']):send(401,{error:'Unauthorized'});
 if(req.method==='GET'&&req.url==='/guilds')return c?send(200,world['@guilds']):send(401,{error:'Unauthorized'});
 if(req.method==='GET'&&req.url==='/market')return c?send(200,world['@market']):send(401,{error:'Unauthorized'});
 if(req.method==='GET'&&req.url==='/character')return c?send(200,c):send(401,{error:'Unauthorized'});
 if(req.method!=='POST'||!['/character','/command','/market','/chat','/auth/google','/auth/logout'].includes(req.url))return send(404,{error:'Not found'});
 let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>16384)return send(413,{error:'Too large'})}const p=JSON.parse(raw);if(!p||typeof p!=='object'||Array.isArray(p))return send(400,{error:'Invalid request'});
 if(req.url==='/auth/google'){
 if(!googleClientId||!verifyGoogle)return send(503,{error:'Google login unavailable'});
 if(typeof p.credential!=='string')return send(400,{error:'Invalid credential'});
 let identity;try{identity=await verifyGoogle(p.credential,googleClientId)}catch{return send(401,{error:'Invalid Google identity'})}
 if(typeof identity?.sub!=='string'||!identity.sub)return send(401,{error:'Invalid Google identity'});
 const account=digest('google:'+identity.sub),accounts=world['@accounts']??{},sessions=world['@sessions']??{};
 const actorKey=accounts[account]??digest(randomUUID()),key=randomUUID();
 save({...world,'@accounts':{...accounts,[account]:actorKey},'@sessions':{...Object.fromEntries(Object.entries(sessions).filter(([,s])=>s.expires>Date.now())),[digest(key)]:{actor:actorKey,expires:Date.now()+86400000}}});
 return send(200,{token:key,character:world[actorKey]??null});
 }
 if(req.url==='/auth/logout'){if(session){const sessions={...world['@sessions']};delete sessions[sessionKey];save({...world,'@sessions':sessions})}return send(200,{ok:true})}
 if(req.url==='/character'&&session){if(!token)return send(401,{error:'Session expired'});if(world[token])return send(409,{error:'Character already exists'});const actor=createCharacter(randomUUID(),p.name,p.classId,'human');save({...world,[token]:actor});return send(201,{token:rawToken,character:actor})}
 if(req.url==='/character'){if(googleClientId)return send(401,{error:'Google login required'});const key=randomUUID();const actor=createCharacter(randomUUID(),p.name,p.classId,'human');save({...world,[digest(key)]:actor});return send(201,{token:key,character:actor})}
 c=token&&Object.hasOwn(world,token)?world[token]:null;
 if(!c)return send(401,{error:'Unauthorized'});if(Date.now()-(last.get(token)||0)<50)return send(429,{error:'Rate limit'});
 if(req.url==='/chat'){const message=typeof p.message==='string'?p.message.trim():'';if(!message||message.length>240||/[\x00-\x1f]/.test(message))return send(400,{error:'Invalid message'});if(Date.now()-(chatLast.get(token)||0)<1500)return send(429,{error:'Chat rate limit'});save({...world,'@chat':[...world['@chat'],{id:randomUUID(),author:c.name,actor:c.id,message,time:Date.now()}].slice(-100)});chatLast.set(token,Date.now());return send(200,world['@chat']);}
 if(req.url==='/market'){if(c.vitals?.battle||c.dungeon?.status==='active')return send(400,{error:'Trading unavailable in combat'});const result=marketAction(actors(),world['@market'],c.id,p);save(merge(result));last.set(token,Date.now());return send(200,{character:world[token],market:world['@market']});}
 if(p.type==='field'){const result=fieldAction(world['@field'],c,p,Date.now());save({...world,'@field':result.field,[token]:result.character});last.set(token,Date.now());return send(200,result.character)}
 if(world['@field'].active[c.id]||p.type==='combat')return send(400,{error:'Use field combat'});
 const next=command(c,p);save({...world,[token]:next});last.set(token,Date.now());return send(200,next);
 }catch(e){return send(400,{error:'Invalid request'})}});
 const tick=(at)=>{const city=advanceCity(world['@city']);const social=agentGuild(stepPopulation(world['@agents'],Math.random,city),world['@guilds']);const competition=agentArena(social.players,world['@arena'],at);save({...merge(agentMarket([...competition.players,...actors().filter(p=>p.controller==='human')],world['@market'])),'@guilds':social.state,'@arena':competition.arena,'@city':city,'@simulationAt':at})};
 const catchup=()=>{const current=now();const previous=world['@simulationAt'];if(!Number.isFinite(previous)||previous>current){save({...world,'@simulationAt':current});return 0}const elapsed=Math.floor((current-previous)/60000);const count=Math.min(elapsed,maxCatchupTicks);for(let i=0;i<count;i++)tick(previous+(i+1)*60000);if(elapsed>count)save({...world,'@simulationAt':current});return count};
 catchup();
 const timer=setInterval(()=>{try{catchup()}catch(e){console.error('Simulation save failed',e)}},60000);timer.unref();server.on('close',()=>clearInterval(timer));return server;
}
export async function startServer({dir='./data',storage,port=Number(process.env.PORT||3000),host=process.env.HOST||'127.0.0.1'}={}){
 let pending,writing=null,failed=false;
 const initialWorld=storage?await storage.load():undefined;
 if(storage&&initialWorld===null)pending={};
 const flush=async()=>{if(writing)await writing;if(!storage||pending===undefined)return;const snapshot=pending;pending=undefined;writing=(async()=>{try{await storage.save(snapshot);failed=false}catch(e){failed=true;pending??=snapshot;console.error('Cloud save failed',e.message)}})();try{await writing}finally{writing=null}};
 const server=makeServer(dir,{initialWorld:initialWorld===null?{}:initialWorld,onSave:world=>{if(storage)pending=world}});
 if(storage){await flush();if(failed){server.emit('close');throw Error('Initial cloud save failed')}}
 const interval=setInterval(()=>void flush(),60000);interval.unref();
 server.on('close',()=>clearInterval(interval));
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,host,resolve)});
 server.flushWorld=flush;
 server.shutdown=async()=>{clearInterval(interval);await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));await flush();if(failed)throw Error('Final cloud save failed')};
 return server;
}
if(process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1]).href){
 const storage=process.env.FIREBASE_DATABASE_URL?firebaseStorage({databaseURL:process.env.FIREBASE_DATABASE_URL}):undefined;
 const server=await startServer({storage});
 let stopping=false;const shutdown=async()=>{if(stopping)return;stopping=true;try{await server.shutdown()}catch(e){console.error(e.message);process.exitCode=1}};
 process.once('SIGTERM',shutdown);process.once('SIGINT',shutdown);
}
