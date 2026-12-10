import {GoogleAuth} from 'google-auth-library';
export function firebaseStorage({databaseURL,auth=new GoogleAuth({scopes:['https://www.googleapis.com/auth/firebase.database','https://www.googleapis.com/auth/userinfo.email']}),request=fetch}={}){
 if(!databaseURL || !/^https:\/\/[a-z0-9.-]+\.(firebaseio\.com|firebasedatabase\.app)\/?$/i.test(databaseURL))throw new Error('Invalid Firebase database URL');
 const url=databaseURL.replace(/\/$/,'')+'/privateWorld/snapshot.json';
 async function call(method,body){
 const token=await auth.getAccessToken();
 if(!token)throw new Error('Firebase server credentials unavailable');
 const res=await request(url,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw new Error('Firebase snapshot request failed: '+res.status);
 return res.json();
 }
 return {async load(){const value=await call('GET');if(value===null)return null;if(value.schema!==1||typeof value.payload!=='string')throw new Error('Invalid snapshot schema');return JSON.parse(value.payload)},async save(world){await call('PUT',{schema:1,savedAt:Date.now(),payload:JSON.stringify(world)})}};
}
