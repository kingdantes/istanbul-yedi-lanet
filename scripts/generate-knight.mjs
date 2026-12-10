import {mkdirSync,writeFileSync} from 'node:fs';
for(const classId of ['knight','warrior','archer','mage','assassin','guard','priest']){
const positions=[],indices=[],parts=[];
function box(name,x,y,z,w,h,d,color){
 const start=positions.length/3,offset=indices.length;
 for(const [a,b,c] of [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]])positions.push(x+a*w/2,y+b*h/2,z+c*d/2);
 for(const i of [0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,3,7,6,3,6,2,0,4,7,0,7,3,1,2,6,1,6,5])indices.push(start+i);
 parts.push({name,offset,count:36,color,x,y,z});
}
const steel=({warrior:[.29,.21,.15,1],archer:[.19,.25,.19,1],mage:[.19,.18,.25,1],assassin:[.12,.13,.15,1],guard:[.15,.17,.18,1],priest:[.48,.43,.34,1]})[classId]??[.24,.26,.27,1],dark=[.10,.11,.12,1],leather=[.19,.12,.08,1],trim=[.42,.34,.19,1];
box('breastplate',0,1.27,0,.44,.48,.29,steel);box('waist',0,.94,0,.30,.20,.23,leather);box('belt',0,.91,0,.36,.08,.28,trim);box('helmet',0,1.65,0,.24,.29,.24,steel);box('visor',0,1.66,.125,.21,.055,.025,dark);box('neck',0,1.47,0,.15,.12,.15,dark);
for(const s of [-1,1]){box('pauldron',s*.28,1.43,0,.22,.19,.31,steel);box('upper arm',s*.29,1.25,0,.14,.27,.16,dark);box('gauntlet',s*.29,.99,.02,.15,.26,.18,steel);box('thigh',s*.11,.70,0,.18,.39,.20,dark);box('greave',s*.11,.31,0,.16,.39,.19,steel);box('boot',s*.11,.075,.05,.17,.15,.29,leather);}
if(['knight','warrior','assassin'].includes(classId)){box('sword',.36,.83,.16,.075,classId==='warrior'?1.2:classId==='assassin'?.35:.84,.035,steel);box('crossguard',.36,1.23,.16,.19,.04,.05,trim);if(classId==='assassin')box('dagger',-.36,.83,.16,.06,.35,.035,steel)}
if(['knight','guard'].includes(classId)){box('shield',-.36,1.08,.20,.39,.61,.09,dark);box('shield boss',-.36,1.08,.26,.15,.15,.06,steel)}
if(['mage','guard','priest'].includes(classId)){box('staff',.36,.9,.16,.055,1.65,.055,leather);box('staff tip',.36,1.76,.16,.12,.22,.12,trim)}
if(classId==='archer'){for(let i=0;i<7;i++){const t=(i-3)/3;box('bow',.36+.16*(1-t*t),.99+t*.34,.16,.065,.12,.05,leather)}box('bowstring',.36,.99,.16,.012,.68,.012,trim)}
if(['mage','priest','assassin','archer'].includes(classId))box('cloak',0,1.02,-.19,.43,.83,.055,steel);
const chunks=[],views=[],accessors=[];let length=0;
function accessor(array,type,component,min,max,target){const raw=Buffer.from(array.buffer);const padded=Buffer.concat([raw,Buffer.alloc((4-raw.length%4)%4)]);const view=views.length;views.push({buffer:0,byteOffset:length,byteLength:raw.length,...(target?{target}:{})});chunks.push(padded);length+=padded.length;const id=accessors.length;accessors.push({bufferView:view,componentType:component,count:array.length/(type==='VEC3'?3:type==='VEC4'?4:1),type,...(min?{min,max}:{})});return id}
const nodes=[{name:classId,children:[]}],meshes=[],materials=[],animations=[];
for(let i=0;i<parts.length;i++){const p=parts[i],coords=positions.slice(i*24,i*24+24).map((v,j)=>v-[p.x,p.y,p.z][j%3]);const min=[0,1,2].map(k=>Math.min(...coords.filter((_,j)=>j%3===k))),max=[0,1,2].map(k=>Math.max(...coords.filter((_,j)=>j%3===k)));const position=accessor(new Float32Array(coords),'VEC3',5126,min,max,34962),index=accessor(new Uint16Array(indices.slice(p.offset,p.offset+p.count).map(v=>v-i*8)),'SCALAR',5123,[0],[7],34963);materials.push({name:p.name,pbrMetallicRoughness:{baseColorFactor:p.color,metallicFactor:.35,roughnessFactor:.85}});meshes.push({primitives:[{attributes:{POSITION:position},indices:index,material:i}]});nodes.push({name:p.name+'_'+i,mesh:i,translation:[p.x,p.y,p.z]});nodes[0].children.push(i+1)}
for(const [name,duration,amplitude] of [['Idle',2,.012],['Walk',.8,.12],['Attack',.42,.22],['Skill',.42,.30]]){const samplers=[],channels=[],time=accessor(new Float32Array([0,duration/2,duration]),'SCALAR',5126,[0],[duration]);for(let i=0;i<parts.length;i++){const p=parts[i];let dz=0,dy=0;if(name==='Idle')dy=p.y>1?.012:0;else if(name==='Walk')dz=/thigh|greave|boot|upper arm|gauntlet/.test(p.name)?amplitude*Math.sign(p.x):0;else dz=p.x>0&&/arm|gauntlet|sword|crossguard|staff|bow|dagger/.test(p.name)?amplitude:0;if(!dy&&!dz)continue;const output=accessor(new Float32Array([p.x,p.y,p.z,p.x,p.y+dy,p.z+dz,p.x,p.y,p.z]),'VEC3',5126);channels.push({sampler:samplers.length,target:{node:i+1,path:'translation'}});samplers.push({input:time,output,interpolation:'LINEAR'})}animations.push({name,samplers,channels})}
const bin=Buffer.concat(chunks),gltf={asset:{version:'2.0',generator:'Yedi Lanet original articulated prototype'},scene:0,scenes:[{nodes:[0]}],nodes,meshes,materials,animations,buffers:[{byteLength:bin.length}],bufferViews:views,accessors};
const pad=(b,v)=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,v)]),json=pad(Buffer.from(JSON.stringify(gltf)),32),data=pad(bin,0);const header=Buffer.alloc(12);header.writeUInt32LE(0x46546c67);header.writeUInt32LE(2,4);header.writeUInt32LE(12+8+json.length+8+data.length,8);function chunk(b,t){const h=Buffer.alloc(8);h.writeUInt32LE(b.length);h.writeUInt32LE(t,4);return Buffer.concat([h,b])}mkdirSync('public/assets/characters',{recursive:true});writeFileSync('public/assets/characters/'+classId+'.glb',Buffer.concat([header,chunk(json,0x4e4f534a),chunk(data,0x004e4942)]));

}
