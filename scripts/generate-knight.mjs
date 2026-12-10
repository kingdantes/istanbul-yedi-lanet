import {mkdirSync,writeFileSync} from 'node:fs';
const positions=[],indices=[],parts=[];
function box(name,x,y,z,w,h,d,color){
 const start=positions.length/3,offset=indices.length;
 for(const [a,b,c] of [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]])positions.push(x+a*w/2,y+b*h/2,z+c*d/2);
 for(const i of [0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,3,7,6,3,6,2,0,4,7,0,7,3,1,2,6,1,6,5])indices.push(start+i);
 parts.push({name,offset,count:36,color});
}
const steel=[.24,.26,.27,1],dark=[.10,.11,.12,1],leather=[.19,.12,.08,1],trim=[.42,.34,.19,1];
box('breastplate',0,1.27,0,.44,.48,.29,steel);box('waist',0,.94,0,.30,.20,.23,leather);box('belt',0,.91,0,.36,.08,.28,trim);box('helmet',0,1.65,0,.24,.29,.24,steel);box('visor',0,1.66,.125,.21,.055,.025,dark);box('neck',0,1.47,0,.15,.12,.15,dark);
for(const s of [-1,1]){box('pauldron',s*.28,1.43,0,.22,.19,.31,steel);box('upper arm',s*.29,1.25,0,.14,.27,.16,dark);box('gauntlet',s*.29,.99,.02,.15,.26,.18,steel);box('thigh',s*.11,.70,0,.18,.39,.20,dark);box('greave',s*.11,.31,0,.16,.39,.19,steel);box('boot',s*.11,.075,.05,.17,.15,.29,leather);}
box('sword',.36,.83,.16,.075,.84,.035,steel);box('crossguard',.36,1.23,.16,.19,.04,.05,trim);box('shield',-.36,1.08,.20,.39,.61,.09,dark);box('shield boss',-.36,1.08,.26,.15,.15,.06,steel);
const pos=Buffer.from(new Float32Array(positions).buffer),idx=Buffer.from(new Uint16Array(indices).buffer),bin=Buffer.concat([pos,idx]);const mins=[0,1,2].map(k=>Math.min(...positions.filter((_,i)=>i%3===k))),maxs=[0,1,2].map(k=>Math.max(...positions.filter((_,i)=>i%3===k)));
const gltf={asset:{version:'2.0',generator:'Yedi Lanet original prototype'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:parts.map((p,i)=>({attributes:{POSITION:0},indices:i+1,material:i}))}],materials:parts.map(p=>({name:p.name,pbrMetallicRoughness:{baseColorFactor:p.color,metallicFactor:.35,roughnessFactor:.85}})),buffers:[{byteLength:bin.length}],bufferViews:[{buffer:0,byteOffset:0,byteLength:pos.length,target:34962},{buffer:0,byteOffset:pos.length,byteLength:idx.length,target:34963}],accessors:[{bufferView:0,componentType:5126,count:positions.length/3,type:'VEC3',min:mins,max:maxs},...parts.map(p=>({bufferView:1,byteOffset:p.offset*2,componentType:5123,count:p.count,type:'SCALAR'}))]};
const pad=(b,v)=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,v)]),json=pad(Buffer.from(JSON.stringify(gltf)),32),data=pad(bin,0);const header=Buffer.alloc(12);header.writeUInt32LE(0x46546c67);header.writeUInt32LE(2,4);header.writeUInt32LE(12+8+json.length+8+data.length,8);function chunk(b,t){const h=Buffer.alloc(8);h.writeUInt32LE(b.length);h.writeUInt32LE(t,4);return Buffer.concat([h,b])}mkdirSync('public/assets/characters',{recursive:true});writeFileSync('public/assets/characters/knight.glb',Buffer.concat([header,chunk(json,0x4e4f534a),chunk(data,0x004e4942)]));
