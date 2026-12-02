import {handleEnquiry,isLocalEnquiry,readEnquiryRequest} from './enquiry-server.js';
import {deliveryIssues} from './enquiry-delivery.mjs';
import {getEnquiryStore,storageIssues} from './enquiry-store.mjs';
import {trustedClientAddress} from './request-identity.mjs';

const reply=(status,message)=>Response.json({message},{status,headers:{'Cache-Control':'no-store'}});
const unconfigured='Online enquiries are not configured yet. Please call or email the team. Your enquiry has not been sent.';
export async function handlePersistentEnquiry(request,env,dependencies={}){
 const local=isLocalEnquiry(request,env);
 const parsed=await readEnquiryRequest(request,env,dependencies);
 if(parsed instanceof Response)return parsed;
 if(deliveryIssues(env).length)return reply(503,unconfigured);
 if(storageIssues(env).length){
  return local?handleEnquiry(request,env,{...dependencies,parsed}):reply(503,unconfigured);
 }
 let store,captured;
 try{
  store=dependencies.store||await getEnquiryStore(env,local);
  captured=await store.capture(parsed.data,parsed.requestId,Date.now(),trustedClientAddress(request,env));
 }catch{return reply(503,'Your enquiry could not be saved. Please call or email the team. Your enquiry has not been submitted.');}
 if(captured.conflict)return reply(409,'This submission has changed. Please reload the form and try again.');
 if(captured.limited)return reply(429,'Please wait before sending another enquiry, or contact the team directly.');
 const received=()=>reply(202,captured.status==='sent'?'Your requirements have been submitted. Our team will contact you. No accommodation has been reserved.':'Your requirements have been saved. Email delivery has not been confirmed. Please contact the team directly if your enquiry is urgent. No accommodation has been reserved.');
 if(captured.existing)return received();
 try{
  const result=await handleEnquiry(request,env,{...dependencies,parsed,enquiryReference:captured.id});
  const status=result.ok?'sent':result.status===429?'retryable':'attention';
  await store.finish(captured.id,status);
  captured.status=status;
  if(status==='retryable')return result;
 }catch{captured.status='attention';}
 return received();
}
