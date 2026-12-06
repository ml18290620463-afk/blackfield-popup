import {gunzipSync,strFromU8} from 'fflate';
// Bounded retries prevent a stalled request from keeping the entire scene blank.
export async function asset(url,kind='json'){
 let error;
 const pending=window.__pendingAssets||(window.__pendingAssets={});pending[url]=true;
 for(let attempt=0;attempt<2;attempt++){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
  try{
   const response=await fetch(url,{signal:controller.signal,cache:attempt?'reload':'default'});
   if(!response.ok)throw new Error(`${url}: HTTP ${response.status}`);
   const value=await response[kind]();delete pending[url];return value;
  }catch(e){error=e;}finally{clearTimeout(timer);}
  if(attempt<1)await new Promise(resolve=>setTimeout(resolve,350*(attempt+1)));
 }
 throw new Error(`Asset unavailable: ${url} (${error.message})`);
}
export async function artwork(url){
 const blob=await asset(url,'blob'),objectURL=URL.createObjectURL(blob);
 try{return await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error(`Image decode failed: ${url}`));img.src=objectURL;});}
 finally{URL.revokeObjectURL(objectURL);}
}

export async function compressedJSON(url){
 return JSON.parse(strFromU8(gunzipSync(new Uint8Array(await asset(url,'arrayBuffer')))));
}
