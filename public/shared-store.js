// Firebase REST compare-and-swap: preserve arrays and empty objects in a JSON payload.
export function sharedStore(databaseURL, request=fetch){
 const url=new URL('/browserWorldV1.json',databaseURL);
 async function read(){
  const r=await request(url,{headers:{'X-Firebase-ETag':'true'},cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error('Dünya okunamadı: '+r.status);
  const etag=r.headers.get('etag');if(!etag)throw Error('Firebase ETag missing');
  const data=await r.json();return {etag,world:data===null?{}:JSON.parse(data.payload)};
 }
 async function transact(change){
  for(let attempt=0;attempt<8;attempt++){
   const {etag,world}=await read();
   const {next,result}=change(world);
   if(next===undefined)return result;
   const r=await request(url,{method:'PUT',headers:{'Content-Type':'application/json','If-Match':etag},body:JSON.stringify({payload:JSON.stringify(next)}),signal:AbortSignal.timeout(15000)});
   if(r.ok)return result;
   if(r.status!==412)throw Error('Dünya kaydedilemedi: '+r.status);
   await new Promise(resolve=>setTimeout(resolve,25*(attempt+1)));
  }
  throw Error('Dünya yoğun; tekrar deneyin.');
 }
 return {read,transact};
}
