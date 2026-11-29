import {getCloudflareContext} from '@opennextjs/cloudflare';
import {handlePersistentEnquiry} from '../../../src/persistent-enquiry.mjs';

export const runtime='nodejs';
export const maxDuration=30;

async function runtimeEnv(){
 let env={...process.env};
 try{
  const cf=await getCloudflareContext({async:true});
  if(cf?.env){
   for(const [key,value] of Object.entries(cf.env)){
    if(typeof value==='string')env[key]=value;
   }
  }
 }catch{/* not running on Cloudflare bindings */}
 return env;
}

export async function POST(request){return handlePersistentEnquiry(request,await runtimeEnv())}
