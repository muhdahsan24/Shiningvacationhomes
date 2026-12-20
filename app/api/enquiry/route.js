import {getCloudflareContext} from '@opennextjs/cloudflare';
import {handleEnquiry} from '../../../src/enquiry-server.js';

export const runtime='nodejs';
export const maxDuration=30;

async function runtimeEnv(){
 let env={...process.env};
 try{
  const cf=await getCloudflareContext({async:true});
  if(cf?.env){
   for(const [key,value] of Object.entries(cf.env)){
    // Keep local .env.local values. Cloudflare bindings only fill missing keys.
    if(typeof value==='string'&&!env[key])env[key]=value;
   }
  }
 }catch{/* not running on Cloudflare bindings */}
 return env;
}

export async function POST(request){return handleEnquiry(request,await runtimeEnv())}
