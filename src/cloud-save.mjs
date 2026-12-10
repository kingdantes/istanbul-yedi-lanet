import {GoogleAuth} from 'google-auth-library';
export function firebaseSnapshot({databaseURL,auth=new GoogleAuth({scopes:['https://www.googleapis.com/auth/firebase.database','https://www.googleapis.com/auth/userinfo.email']}),request=fetch}){
 const url=new URL(databaseURL);
 if(url.protocol!=='https:'||!/(^|\.)(firebaseio\.com|firebasedatabase\.app)$/.test(url.hostname)||url.pathname!=='/'||url.search||url.hash||url.username||url.password)throw Error('Invalid Firebase database URL');
 const endpoint=new URL('/privateWorld.json',url);
 async function call(method,value){
 const token=await auth.getAccessToken();
 if(!token)throw Error('Firebase credentials unavailable');
 const response=await request(endpoint,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:value===undefined?undefined:JSON.stringify(value),signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('Firebase snapshot request failed: '+response.status);
 return response.json();
 }
 return {load:()=>call('GET'),save:world=>call('PUT',{payload:JSON.stringify(world)})};
}
